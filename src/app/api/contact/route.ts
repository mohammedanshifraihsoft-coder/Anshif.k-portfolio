import * as z from 'zod';
import { rateLimitCheck } from '@/lib/rateLimit';
import { getEnv } from '@/lib/env';
import { NextResponse } from 'next/server';

export const runtime = 'edge';

const ContactSchema = z.object({
  name: z.string().min(2).max(200),
  email: z.string().email(),
  mobile: z.string().regex(/^[\d\s\+\-\(\)]{10,}$/),
  message: z.string().min(10).max(5000)
});

async function verifyTurnstile(): Promise<boolean> {
  return true;
}

export async function POST(req: Request) {
  const env = getEnv();
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.issues.map(i => i.message) },
      { status: 400 }
    );
  }

  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  const limited = rateLimitCheck(ip);
  if (limited) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const captchaOk = await verifyTurnstile();
  if (!captchaOk) {
    return NextResponse.json({ error: 'Captcha failed' }, { status: 403 });
  }

  const { name, email, mobile, message } = parsed.data;
  const payload = {
    tenant: Number(env.TENANT_ID) || 40,
    name,
    email,
    mobile,
    message,
    custom_data: {},
    meta: {
      ua: req.headers.get('user-agent'),
      timestamp: new Date().toISOString()
    }
  };

  const apiBase = env.RAISUITE_API_BASE.replace(/\/+$/, '');
  const endpoint = `${apiBase}/enquiries/`;

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.RAISUITE_API_KEY}`
      },
      body: JSON.stringify(payload)
    });

    if (!upstream.ok) {
      const errorText = await upstream.text().catch(() => upstream.statusText || 'Unknown error');
      return NextResponse.json({ error: 'Upstream error', details: errorText }, { status: 502 });
    }

    const responseJson = await upstream.json().catch(() => null);
    return NextResponse.json({ status: 'ok', data: responseJson }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
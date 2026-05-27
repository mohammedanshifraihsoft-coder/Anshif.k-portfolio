import { useState, useEffect, useRef } from "react";
import "./index.css";

/* ── DATA ── */
const PROJECTS = [
  {
    id: 1,
    title: "ShopVibe – E-Commerce Frontend",
    desc: "A fully responsive online shopping experience built with pure HTML, CSS & JavaScript. Features a dynamic product grid, cart drawer with live item count, smooth page transitions, and a polished checkout flow — all without a single framework.",
    tags: ["HTML", "CSS", "JavaScript"],
    tagStyles: ["", "cyan", "lime"],
    image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=1200&auto=format&fit=crop",
    year: "2026",
  },
  {
    id: 2,
    title: "CalcPy – Python Calculator",
    desc: "A sleek terminal-based calculator game in Python. Supports arithmetic, history recall, and a timed challenge mode where you race the clock to solve equations.",
    tags: ["Python", "Game", "CLI"],
    tagStyles: ["lime", "", "cyan"],
    image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?q=80&w=1000&auto=format&fit=crop",
    year: "2026",
  },
  {
    id: 3,
    title: "This Portfolio – React",
    desc: "A colorful, animated developer portfolio built in React. Typewriter hero, animated skill bars, project cards with hover effects, and a fully responsive layout — crafted entirely from scratch.",
    tags: ["React", "CSS", "Animations"],
    tagStyles: ["cyan", "", "orange"],
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1000&auto=format&fit=crop",
    year: "2026",
  },
];

const SKILLS = [
  { name: "HTML5",      pct: 95, icon: "🌐", grad: "var(--grad-3)" },
  { name: "CSS3",       pct: 90, icon: "🎨", grad: "var(--grad-hero)" },
  { name: "JavaScript", pct: 82, icon: "⚡", grad: "var(--grad-2)" },
  { name: "React",      pct: 80, icon: "⚛️",  grad: "var(--grad-hero)" },
  { name: "Python",     pct: 72, icon: "🐍", grad: "var(--grad-2)" },
  { name: "Responsive", pct: 88, icon: "📱", grad: "var(--grad-3)" },
];

const ROLES = ["Frontend Developer", "React Builder", "UI Craftsman", "Web Creator"];

const TICKER_ITEMS = ["HTML", "CSS", "JavaScript", "React", "Python", "Git", "UI/UX", "Responsive"];

/* ── COMPONENT ── */
export default function Portfolio() {
  const [menuOpen, setMenuOpen]   = useState(false);
  const [scrolled, setScrolled]   = useState(false);
  const [typed,    setTyped]      = useState("");
  const [roleIdx,  setRoleIdx]    = useState(0);
  const [charIdx,  setCharIdx]    = useState(0);
  const [deleting, setDeleting]   = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMobile, setContactMobile] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState("idle");
  const [contactError, setContactError] = useState("");
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const dotRef  = useRef(null);
  const ringRef = useRef(null);

  /* scroll */
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  /* custom cursor */
  useEffect(() => {
    const move = (e) => {
      if (dotRef.current)  { dotRef.current.style.left  = e.clientX + "px"; dotRef.current.style.top  = e.clientY + "px"; }
      if (ringRef.current) { ringRef.current.style.left = e.clientX + "px"; ringRef.current.style.top = e.clientY + "px"; }
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  /* typewriter */
  useEffect(() => {
    const cur = ROLES[roleIdx];
    let t;
    if (!deleting && charIdx < cur.length) {
      t = setTimeout(() => { setTyped(cur.slice(0, charIdx + 1)); setCharIdx(c => c + 1); }, 78);
    } else if (!deleting && charIdx === cur.length) {
      t = setTimeout(() => setDeleting(true), 2000);
    } else if (deleting && charIdx > 0) {
      t = setTimeout(() => { setTyped(cur.slice(0, charIdx - 1)); setCharIdx(c => c - 1); }, 40);
    } else {
      setDeleting(false);
      setRoleIdx(i => (i + 1) % ROLES.length);
    }
    return () => clearTimeout(t);
  }, [charIdx, deleting, roleIdx]);

  async function handleContactSubmit(e) {
    e.preventDefault();
    if (contactSubmitting) return;

    setContactSubmitting(true);
    setContactStatus('idle');
    setContactError('');

    try {
      const res = await fetch('https://staging-api.raihsuite.com/v1/crm/enquiries/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tenant: 40,
          name: contactName,
          email: contactEmail,
          mobile: contactMobile,
          phone: null,
          message: contactMessage,
          custom_data: {},
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setContactStatus('error');
        setContactError(data?.error || 'Unable to submit form.');
      } else {
        setContactStatus('success');
        setContactName('');
        setContactEmail('');
        setContactMobile('');
        setContactMessage('');
        setShowSuccessPopup(true);
      }
    } catch (err) {
      setContactStatus('error');
      setContactError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setContactSubmitting(false);
    }
  }

  useEffect(() => {
    if (!showSuccessPopup) return;
    const timer = setTimeout(() => setShowSuccessPopup(false), 3500);
    return () => clearTimeout(timer);
  }, [showSuccessPopup]);

  return (
    <>
      {/* Noise + Cursor */}
      <div className="noise" />
      <div className="cursor-dot" ref={dotRef} />
      <div className="cursor-ring" ref={ringRef} />
      {showSuccessPopup && (
        <div className="success-popup">
          <strong className="success-popup-title">Message sent!</strong>
          <p className="success-popup-text">Your enquiry was submitted successfully.</p>
        </div>
      )}

      {/* ── NAVBAR ── */}
      <header className={`navbar${scrolled ? " scrolled" : ""}`}>
        <a href="#home" className="nav-logo">Anshif.</a>
        <nav className="nav-links">
          {["Home","About","Skills","Projects","Contact"].map(n => (
            <a key={n} href={`#${n.toLowerCase()}`} className="nav-a">{n}</a>
          ))}
        </nav>
        <a href="#contact" className="nav-cta">Hire Me </a>
        <button className="menu-btn" onClick={() => setMenuOpen(o => !o)} aria-label="menu">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            {menuOpen
              ? <><line x1="3" y1="3" x2="19" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="19" y1="3" x2="3" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>
              : <><line x1="3" y1="6"  x2="19" y2="6"  stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="3" y1="11" x2="19" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="3" y1="16" x2="19" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>
            }
          </svg>
        </button>
      </header>

      {menuOpen && (
        <div className="mobile-nav">
          {["Home","About","Skills","Projects","Contact"].map(n => (
            <a key={n} href={`#${n.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{n}</a>
          ))}
        </div>
      )}

      {/* ── HERO ── */}
      <section id="home" className="hero">
        <div className="blob blob-1" /><div className="blob blob-2" /><div className="blob blob-3" />

        <div className="hero-tag">
          <div className="hero-tag-dot" />
          Available for freelance work
        </div>

        <h1 className="hero-name">
          Hello, I'm<br /><span className="gradient-word">Anshif</span>
        </h1>

        <div className="hero-typed-wrap">
          <span className="hero-typed-text">
            {typed}<span className="hero-cursor">|</span>
          </span>
        </div>

        <p className="hero-desc">
          I craft fast, beautiful and responsive web experiences — from pixel-perfect
          landing pages to interactive React apps. Let's build something remarkable.
        </p>

        <div className="hero-actions">
          <a href="#projects" className="btn-grad">View My Work →</a>
          <a href="#contact"  className="btn-outline">Get In Touch</a>
        </div>

        {/* Floating badge */}
        <div className="hero-badge">
          <div className="hero-badge-ring" />
          <div className="hero-badge-inner">
            <span className="hero-badge-num">4+</span>
            <span className="hero-badge-label">Projects</span>
          </div>
        </div>

        <div className="scroll-hint">
          <div className="scroll-line" /> Scroll down
        </div>
      </section>

      {/* ── TICKER ── */}
      <div className="ticker-outer">
        <div className="ticker-track">
          {[...Array(3)].map((_, si) =>
            TICKER_ITEMS.map((item, i) => (
              <span key={`${si}-${i}`} className="ticker-item">
                <span className="ticker-dot" />{item}
              </span>
            ))
          )}
        </div>
      </div>

      {/* ── ABOUT ── */}
      <section id="about" className="section">
        <div className="section-inner">
          <span className="section-eyebrow">01 — About Me</span>
          <div className="about-layout">
            <div className="about-img-wrap">
              <img
                src="https://images.unsplash.com/photo-1537432376769-00f5c2f4c8d2?q=80&w=800&auto=format&fit=crop"
                alt="Anshif coding"
              />
              <div className="about-img-overlay" />
              <div className="about-img-tag">
                <span className="about-img-tag-val">1+</span>
                <span className="about-img-tag-lbl">Years coding</span>
              </div>
            </div>

            <div className="about-body">
              <h2 className="section-title" style={{ marginBottom: "28px" }}>
                Turning ideas into<br /><span>digital reality</span>
              </h2>
              <p>
                I'm Anshif — a passionate frontend developer from Kerala, India. I love building
                web experiences that feel alive: smooth animations, clean layouts, and interfaces
                people actually enjoy using.
              </p>
              <p>
                From e-commerce storefronts to Python terminal games, I dive deep into every
                project and push my craft forward. I believe great code and great design are
                inseparable.
              </p>

              <div className="about-chips">
                {["React", "HTML5", "CSS3", "JavaScript", "Python", "Git", "Responsive Design", "UI/UX"].map(c => (
                  <span key={c} className="chip">{c}</span>
                ))}
              </div>

              <div className="about-stats">
                {[{v:"4+",l:"Projects"},{v:"6+",l:"Skills"},{v:"100%",l:"Passion"}].map(s => (
                  <div key={s.l} className="stat-box">
                    <div className="stat-box-val">{s.v}</div>
                    <div className="stat-box-lbl">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SKILLS ── */}
      <section id="skills" className="section skills-section">
        <div className="section-inner">
          <span className="section-eyebrow">02 — Skills</span>
          <h2 className="section-title">My <span>tech stack</span></h2>
          <div className="skills-layout">
            {SKILLS.map((s, i) => (
              <div key={s.name} className="skill-card">
                <div className="skill-top">
                  <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
                    <div className="skill-icon" style={{ background:`${s.grad.replace("var(","").replace(")","")},0.12)`.replace("var(--grad-hero),0.12)","rgba(255,60,172,.12)").replace("var(--grad-2),0.12)","rgba(181,255,77,.12)").replace("var(--grad-3),0.12)","rgba(255,122,61,.12)") }}>
                      {s.icon}
                    </div>
                    <span className="skill-name">{s.name}</span>
                  </div>
                  <span className="skill-pct-label">{s.pct}</span>
                </div>
                <div className="skill-bar">
                  <div className="skill-fill" style={{ "--w":`${s.pct}%`, "--d":`${i * 0.1}s` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROJECTS ── */}
      <section id="projects" className="section">
        <div className="section-inner">
          <div className="proj-header">
            <div>
              <span className="section-eyebrow">03 — Work</span>
              <h2 className="section-title" style={{ marginBottom:0 }}>
                Selected <span>projects</span>
              </h2>
            </div>
            <a href="#contact" className="proj-view-all">Start a project →</a>
          </div>

          <div className="proj-grid">
            {PROJECTS.map(p => (
              <div key={p.id} className="proj-card">
                <img src={p.image} alt={p.title} className="proj-card-img" />
                <div className="proj-card-body">
                  <div className="proj-tags">
                    {p.tags.map((t, i) => (
                      <span key={t} className={`proj-tag ${p.tagStyles[i] || ""}`}>{t}</span>
                    ))}
                  </div>
                  <h3 className="proj-card-title">{p.title}</h3>
                  <p className="proj-card-desc">{p.desc}</p>
                  <div className="proj-card-footer">
                    <span className="proj-year">{p.year}</span>
                    <a href="#" className="proj-link-btn" aria-label="View project">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M3 13L13 3M13 3H6M13 3V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="section contact-section">
        <div className="section-inner">
          <span className="section-eyebrow">04 — Contact</span>
          <div className="contact-grid">
            <div>
              <h2 className="contact-info-title">
                Let's build<br />something<br /><span>amazing</span>
              </h2>
              <p className="contact-info-sub">
                Got a project in mind? I'm open to freelance work, collaborations,
                or just a good conversation about the web.
              </p>
              <div className="contact-socials">
                {[
                  { icon: <GithubIcon />,    label: "github.com/anshif",    href: "https://github.com"    },
                  { icon: <LinkedinIcon />,  label: "linkedin.com/in/anshif", href: "https://linkedin.com" },
                  { icon: <InstagramIcon />, label: "@anshif",              href: "https://instagram.com" },
                ].map(s => (
                  <a key={s.label} href={s.href} className="social-pill">
                    {s.icon}{s.label}
                  </a>
                ))}
              </div>
            </div>

            <form className="contact-form" onSubmit={handleContactSubmit}>
              {contactStatus === 'success' && (
                <div className="form-alert success">Message sent successfully.</div>
              )}
              {contactStatus === 'error' && (
                <div className="form-alert error">{contactError || 'Failed to send message.'}</div>
              )}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input
                    className="form-input"
                    type="text"
                    placeholder="Your name"
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    className="form-input"
                    type="email"
                    placeholder="your@email.com"
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Mobile</label>
                <input
                  className="form-input"
                  type="tel"
                  placeholder="+91 9539414986"
                  value={contactMobile}
                  onChange={e => setContactMobile(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea
                  className="form-input"
                  rows={5}
                  placeholder="Tell me about your project..."
                  value={contactMessage}
                  onChange={e => setContactMessage(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="form-submit" disabled={contactSubmitting}>
                {contactSubmitting ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
        <div className="blob blob-1" style={{ opacity:.08 }} />
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <a href="#home" className="footer-logo">Anshif.</a>
        <span className="footer-copy">© 2026 Anshif — Built with React & ❤️</span>
        <a href="#home" className="footer-back">↑ Back to top</a>
      </footer>
    </>
  );
}

/* ── INLINE SVG ICONS ── */
const GithubIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
  </svg>
);
const LinkedinIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
  </svg>
);
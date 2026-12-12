import { useEffect, useState } from "react";
import { FaWhatsapp, FaLinkedinIn } from "react-icons/fa";
import { SiGithub, SiFiverr } from "react-icons/si";
import { TbWorld, TbArrowDownRight, TbArrowUpRight, TbMail, TbBriefcase, TbX, TbMessageCircle } from "react-icons/tb";
import "./site.css";
import Reel from "./Reel";

// ── CONTACT DETAILS (edit here) ──────────────────────────────────────────────
const CONTACT = {
  email: "harikishan0058@email.com",
  whatsapp: "918088305456", // country code + number, digits only
  whatsappLabel: "+91 80883 05456",
  whatsappText: "Hi Hari, I saw your portfolio and would like to talk about a project.",
  github: "https://github.com/25Devmaker",
  linkedin: "https://www.linkedin.com/in/hari-kishan-devmaker",
  fiverr: "https://www.fiverr.com/garry_field",
};
const WA_LINK = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(CONTACT.whatsappText)}`;
const MAIL_LINK = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Project enquiry from your portfolio")}`;

// Your photo: save it as public/hari.jpg (a portrait on a plain background works best).
const PHOTO = "/hari.jpg";

// ── WORK SHOWCASE ────────────────────────────────────────────────────────────
// img: put screenshots in public/work/ and point to them here.
const WORK = [
  {
    title: "VTON` Studio",
    role: "FLUX.2 Klein · ComfyUI · React",
    desc: "A virtual try-on and fashion image studio. Add a model and garments, and FLUX.2 Klein on a Colab GPU dresses them.",
    imgs: ["/work/klein-studio-tryon.jpg"],
    link: "https://github.com/25Devmaker/VTON",
    live: "https://vton-studio-omega.vercel.app/",
    bg: "#e4e2dc",
  },
  {
    title: "Image Prompt Generator",
    role: "Llama 4 · Gradio",
    desc: "Upload an image and get a detailed prompt to recreate it, with subject, lighting, palette and mood.",
    imgs: ["/work/llama4-example2.png"],
    link: "https://github.com/25Devmaker/llama4-image-caption-generator",
    bg: "#ece4d8",
  },
  {
    title: "ReActor Face Swap",
    role: "ComfyUI · Gradio",
    desc: "A web app that runs a ComfyUI face-swap workflow on a cloud GPU.",
    imgs: ["/work/reactor-demo.png"],
    link: "https://github.com/25Devmaker/Reactor-Faceswap",
    bg: "#d8d6d0",
  },
  {
    title: "LLM Tool-Call Lead Gen",
    role: "Groq · SerpAPI · Telegram",
    desc: "An agent that searches Google through tool calling and sends qualified leads to Telegram.",
    imgs: ["/work/llm-toolcalldef.png"],
    link: "https://github.com/25Devmaker/llm-tool-call",
    bg: "#dde6e3",
    tall: true,
  },
  {
    title: "ExamPass AI",
    role: "RAG agent · Telegram bot",
    desc: "Answers exam questions straight from your semester PDFs.",
    imgs: ["/work/og-Exam-pass_AI.png"],
    link: "https://github.com/25Devmaker/Exam-pass_AI",
    bg: "#e6e1f0",
  },
  {
    title: "MCP Agent Servers",
    role: "MCP · Automation",
    desc: "13 tools across two agents, including a standup autopilot for GitHub, Jira and Slack.",
    imgs: ["/work/og-MCPservers.png"],
    link: "https://github.com/25Devmaker/MCPservers",
    bg: "#e1e6ec",
  },
];

// ── HELPERS ──────────────────────────────────────────────────────────────────
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function useClock() {
  const fmt = () =>
    new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 30000);
    return () => clearInterval(id);
  }, []);
  return t;
}

// ── SECTIONS ─────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`nav${scrolled ? " scrolled" : ""}`}>
      <a href="#top" className="nav__brand">© Code by Hari</a>
      <nav className="nav__links">
        <a href="#work">Work</a>
        <a href="#video">Videos</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}

function Portrait() {
  const [ok, setOk] = useState(true);
  return (
    <div className="portrait">
      {ok ? (
        <img src={PHOTO} alt="Hari Kishan Reddy" onError={() => setOk(false)} draggable={false} />
      ) : (
        <div className="portrait__empty">
          <span>Photo</span>
          <small>save as public/hari.jpg</small>
        </div>
      )}
    </div>
  );
}

function Hero() {
  const name = "Hari Kishan Reddy —";
  return (
    <section className="hero" id="top">
      <Portrait />
      <div className="hero__meta">
        <div className="pill-loc">
          <span>Based in<br />Bengaluru,<br />India</span>
          <span className="pill-loc__icon"><TbWorld size={26} /></span>
        </div>
        <div className="hero__role">
          <TbArrowDownRight size={30} strokeWidth={1.4} />
          AI Engineer &amp;<br />Generative AI Developer
        </div>
      </div>
      <div className="marquee" aria-label="Hari Kishan Reddy">
        {[0, 1].map((k) => (
          <div className="marquee__track" key={k} aria-hidden={k === 1}>
            {[0, 1].map((i) => <span className="marquee__item" key={i}>{name}</span>)}
          </div>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="section section--alt" id="about">
      <div className="wrap statement">
        <p className="statement__big reveal">
          I build AI agents, automations and generative content tools that turn slow, manual work into a single prompt.
        </p>
        <div className="statement__side reveal">
          <p>
            AI engineer from Bengaluru. Most recently an AI Initiatives Intern at Newton School, building an ad-creative
            engine on Claude, and a freelance generative AI developer on Fiverr since 2024.
          </p>
          <a href="#work" className="round-btn"><span>See my work</span></a>
        </div>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className="section" id="work">
      <div className="wrap">
        <div className="work__head">
          <div className="eyebrow">Recent work</div>
        </div>
        <div className="work-grid">
          {WORK.map((w) => (
            <article className="card reveal" key={w.title}>
            <a className="card__link" href={w.live || w.link} target="_blank" rel="noreferrer">
              <div className={`card__media${w.imgs.length > 1 ? " card__media--pair" : ""}${w.tall ? " card__media--tall" : ""}`} style={{ background: w.bg }}>
                {w.imgs.map((src, i) => (
                  <img src={src} alt={`${w.title} ${i + 1}`} loading="lazy" key={src} draggable={false} />
                ))}
              </div>
              <div className="card__body">
                <div className="card__title">
                  {w.title}
                  <TbArrowUpRight size={26} strokeWidth={1.5} />
                </div>
                <div className="card__role">{w.role}</div>
              </div>
              <p className="card__desc">{w.desc}</p>
            </a>
            {w.live && (
              <div className="card__links">
                <a className="card__chip card__chip--live" href={w.live} target="_blank" rel="noreferrer">
                  <TbWorld size={16} /> Live site
                </a>
                <a className="card__chip" href={w.link} target="_blank" rel="noreferrer">
                  <SiGithub size={15} /> Code
                </a>
              </div>
            )}
            </article>
          ))}
        </div>
        <div className="work__more">
          <a className="pill-btn" href={CONTACT.github} target="_blank" rel="noreferrer">
            <SiGithub size={17} /> More work on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const time = useClock();
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div className="contact__head reveal">
          <div className="contact__avatar"><img src="/avatar.jpg" alt="Hari Kishan Reddy" draggable={false} /></div>
          <h2 className="contact__title">Let's work<br />together</h2>
        </div>
        <div className="contact__rule">
          <a className="round-btn" href={WA_LINK} target="_blank" rel="noreferrer"><span>Get in touch</span></a>
        </div>
        <div className="contact__pills">
          <a className="cpill" href={MAIL_LINK}><TbMail size={20} /> {CONTACT.email}</a>
          <a className="cpill cpill--wa" href={WA_LINK} target="_blank" rel="noreferrer">
            <FaWhatsapp size={20} /> WhatsApp {CONTACT.whatsappLabel}
          </a>
        </div>

        <footer className="footer">
          <div className="footer__group">
            <div><div className="footer__label">Version</div>{new Date().getFullYear()} © Edition</div>
            <div><div className="footer__label">Local time</div>{time} IST</div>
          </div>
          <div>
            <div className="footer__label">Socials</div>
            <div className="footer__socials">
              <a href={CONTACT.github} target="_blank" rel="noreferrer"><SiGithub size={15} /> GitHub</a>
              <a href={CONTACT.linkedin} target="_blank" rel="noreferrer"><FaLinkedinIn size={15} /> LinkedIn</a>
              <a href={CONTACT.fiverr} target="_blank" rel="noreferrer"><TbBriefcase size={16} /> Fiverr</a>
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
}

// Discourage saving images and videos: no right-click menu, dragging or "Save as" on media.
// (A public site can't fully stop downloads; screenshots and dev tools still work.)
function useMediaProtection() {
  useEffect(() => {
    const isMedia = (t) => t instanceof Element && t.closest("img, video, picture, .strip, .modal, .launch__player, .card__media, .portrait, .contact__avatar");
    const block = (e) => { if (isMedia(e.target)) e.preventDefault(); };
    const keys = (e) => {
      // Ctrl/Cmd + S (save page)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") e.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    document.addEventListener("keydown", keys);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
      document.removeEventListener("keydown", keys);
    };
  }, []);
}

function SocialFloat() {
  const [open, setOpen] = useState(false);
  return (
    <nav className={`social-float${open ? " is-open" : ""}`} aria-label="Social links">
      <a href={CONTACT.github} target="_blank" rel="noreferrer" aria-label="GitHub"><SiGithub size={22} /></a>
      <a href={CONTACT.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedinIn size={21} /></a>
      <a href={CONTACT.fiverr} target="_blank" rel="noreferrer" aria-label="Fiverr"><SiFiverr size={30} /></a>
      <a href={WA_LINK} target="_blank" rel="noreferrer" aria-label="WhatsApp"><FaWhatsapp size={23} /></a>
      {/* phones: one button that opens the four links */}
      <button className="social-float__toggle" onClick={() => setOpen((o) => !o)}
        aria-expanded={open} aria-label={open ? "Close links" : "Open social links"}>
        {open ? <TbX size={22} /> : <TbMessageCircle size={22} />}
      </button>
    </nav>
  );
}

export default function App() {
  useReveal();
  useMediaProtection();
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <Work />
        <Reel />
        <Contact />
      </main>
      <SocialFloat />
    </>
  );
}

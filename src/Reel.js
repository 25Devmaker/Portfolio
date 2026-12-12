import { useEffect, useRef, useState } from "react";
import { TbArrowLeft, TbArrowRight, TbPlayerPlayFilled, TbVolume, TbVolumeOff, TbX } from "react-icons/tb";

// ── VIDEO & AI CONTENT ───────────────────────────────────────────────────────
// Files live in public/media/hls/<id>/. Videos are streamed in short watermarked chunks (HLS):
// loop/index.m3u8 (8 s muted strip loop), full/index.m3u8 (full cut with sound), poster.jpg,
// and wide.jpg for 16:9 videos. Posters: thumb.jpg and full.jpg. Nothing is served as one .mp4.
const v = (id, brand, title, wide = false) => ({ id, brand, title, type: "video", wide });
const c = (id, title) => ({ id, brand: "Newton School", title, type: "image" });

// Picked by Hari: videos and posters made with Creative Engine.
const REEL = [
  v("n01", "Newton School", "Agentic AI, AI engineer ad"),
  c("i01", "SDE to FDE, spotlight poster"),
  v("n04", "Newton School", "Data Science, cricket ad"),
  c("i03", "Make your move, poster"),
  v("n09", "Newton School", "DS referral explainer, 16:9", true),
  v("n02", "Newton School", "Agentic workflows reel"),
  c("i02", "Stop waiting for AI, poster"),
  v("n05", "Newton School", "Another year, same role?"),
  c("i06", "But you can stay ahead, poster"),
  v("n08", "Newton School", "Alumni showcase"),
  v("n03", "Newton School", "AI engineer, countdown ad"),
  c("i05", "Start 2027 as an AI Engineer, poster"),
  v("n10", "Newton School", "How to choose a course, explainer", true),
  v("n06", "Newton School", "Data analyst roadmap"),
  c("i04", "Start building like one, poster"),
  v("n07", "Newton School", "Same three skills, motion UI"),
  c("i08", "What AI products have you shipped?, poster"),
  v("n11", "Creative Engine", "Launch film, 16:9", true),
  c("i07", "Start your 2027, poster"),
];

const TOOLS = ["Creative Engine", "Higgsfield", "EffectCraft", "Figma"];

const COPIES = 4; // the strip list is repeated so the loop never shows an edge
const GAP = 16;   // keep in step with .reel__track gap in site.css

// Auto-scrolls the strip row, and lets people drag it (mouse), swipe it (touch),
// scroll it sideways (trackpad) or nudge it with the arrow buttons. Loops forever.
function useSlider(viewportRef, trackRef) {
  const st = useRef({ x: 0, target: null, drag: null, moved: false, hover: false });
  useEffect(() => {
    const vp = viewportRef.current, track = trackRef.current, s = st.current;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const speed = reduce ? 0 : 38; // px per second
    let raf, last = performance.now(), resumeAt = 0;
    const copyWidth = () => (track.scrollWidth + GAP) / COPIES;

    const tick = (now) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      if (!s.drag) {
        if (s.target !== null) {
          const d = s.target - s.x;
          s.x += d * Math.min(1, dt * 9);
          if (Math.abs(d) < 0.5) { s.x = s.target; s.target = null; }
        } else if (!s.hover && now > resumeAt) {
          s.x += speed * dt;
        }
      }
      const w = copyWidth();
      if (w > 0 && (s.x < 0 || s.x >= w)) {
        const shift = Math.floor(s.x / w) * w;
        s.x -= shift;
        if (s.target !== null) s.target -= shift;
        if (s.drag) s.drag.x0 -= shift;
      }
      track.style.transform = `translate3d(${-s.x}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const down = (e) => {
      if (e.button !== 0) return;
      s.drag = { start: e.clientX, x0: s.x };
      s.moved = false;
      s.target = null;
    };
    const move = (e) => {
      if (!s.drag) return;
      const dx = e.clientX - s.drag.start;
      if (Math.abs(dx) > 6) { s.moved = true; vp.classList.add("is-dragging"); }
      if (s.moved) s.x = s.drag.x0 - dx;
    };
    const up = () => {
      if (!s.drag) return;
      s.drag = null;
      vp.classList.remove("is-dragging");
      resumeAt = performance.now() + 1500;
    };
    // a drag shouldn't also count as a click that opens the player
    const click = (e) => {
      if (s.moved) { e.preventDefault(); e.stopPropagation(); s.moved = false; }
    };
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical: let the page scroll
      e.preventDefault();
      s.target = null;
      s.x += e.deltaX;
      resumeAt = performance.now() + 1500;
    };
    const enter = () => { s.hover = true; };
    const leave = () => { s.hover = false; up(); };
    const noDrag = (e) => e.preventDefault();

    vp.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    vp.addEventListener("click", click, true);
    vp.addEventListener("wheel", wheel, { passive: false });
    vp.addEventListener("mouseenter", enter);
    vp.addEventListener("mouseleave", leave);
    vp.addEventListener("dragstart", noDrag);
    return () => {
      cancelAnimationFrame(raf);
      vp.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      vp.removeEventListener("click", click, true);
      vp.removeEventListener("wheel", wheel);
      vp.removeEventListener("mouseenter", enter);
      vp.removeEventListener("mouseleave", leave);
      vp.removeEventListener("dragstart", noDrag);
    };
  }, [viewportRef, trackRef]);

  // arrow buttons: glide about half a screen
  return (dir) => {
    const s = st.current;
    s.target = (s.target ?? s.x) + dir * viewportRef.current.clientWidth * 0.5;
  };
}

const M = (id, file) => `/media/hls/${id}/${file}`;

// Streams an HLS playlist into a <video>: Safari plays it natively, other browsers use hls.js.
// While `active` is false nothing is loaded.
let hlsLib; // hls.js is loaded on first use, not with the page
const loadHls = () => (hlsLib ??= import("hls.js").then((m) => m.default));

function useHlsSource(ref, src, active = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    let hls, cancelled = false;
    const play = () => {
      if (!el.autoplay && !el.dataset.play) return;
      const p = el.play?.();
      if (p && p.catch) p.catch(() => {});
    };
    loadHls().then((Hls) => {
      if (cancelled) return;
      if (Hls.isSupported()) {
        hls = new Hls({ maxBufferLength: 12 });
        hls.loadSource(src);
        hls.attachMedia(el);
      } else if (el.canPlayType("application/vnd.apple.mpegurl")) {
        el.src = src; // Safari on iPhone plays HLS natively
      }
      play();
    }).catch(() => {});
    return () => {
      cancelled = true;
      if (hls) hls.destroy();
      el.removeAttribute("src");
      try { el.load(); } catch { /* not supported in tests */ }
    };
  }, [ref, src, active]);
}

const NO_SAVE = {
  controlsList: "nodownload noplaybackrate noremoteplayback",
  disablePictureInPicture: true,
  disableRemotePlayback: true,
  draggable: false,
};

// plays a muted loop only while it's on screen, so 40+ strips don't all decode at once
function LoopVideo({ id }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useHlsSource(ref, M(id, "loop/index.m3u8"), visible);
  return (
    <video ref={ref} poster={M(id, "poster.jpg")} data-play="1"
      muted loop playsInline preload="none" aria-hidden="true" {...NO_SAVE} />
  );
}

function Strip({ item, onOpen }) {
  return (
    <button className="strip" onClick={() => onOpen(item)} aria-label={`${item.brand}: ${item.title}`}>
      {item.type === "video"
        ? <LoopVideo id={item.id} />
        : <img src={M(item.id, "thumb.jpg")} alt="" loading="lazy" draggable={false} />}
      <span className="strip__label">
        {item.type === "video" && <TbPlayerPlayFilled size={12} />}
        <b>{item.brand}</b>
        <span>{item.title}</span>
      </span>
    </button>
  );
}

function ModalVideo({ item }) {
  const ref = useRef(null);
  useHlsSource(ref, M(item.id, "full/index.m3u8"));
  return <video ref={ref} poster={M(item.id, item.wide ? "wide.jpg" : "poster.jpg")} controls autoPlay playsInline {...NO_SAVE} />;
}

function MediaModal({ item, onClose }) {
  useEffect(() => {
    if (!item) return;
    const key = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [item, onClose]);
  if (!item) return null;
  return (
    <div className={`modal${item.wide ? " modal--wide" : ""}`} role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <button className="modal__close" onClick={onClose} aria-label="Close"><TbX size={22} /></button>
      <figure className="modal__body" onClick={(e) => e.stopPropagation()}>
        {item.type === "video"
          ? <ModalVideo item={item} />
          : <img src={M(item.id, "full.jpg")} alt={item.title} draggable={false} />}
        <figcaption><b>{item.brand}</b> · {item.title}</figcaption>
      </figure>
    </div>
  );
}

function LaunchFilm() {
  const ref = useRef(null);
  const [muted, setMuted] = useState(true);
  useHlsSource(ref, M("launch", "full/index.m3u8"));
  function toggle() {
    const el = ref.current;
    el.muted = !el.muted;
    if (!el.muted) { el.currentTime = 0; el.play().catch(() => {}); }
    setMuted(el.muted);
  }
  return (
    <div className="launch reveal">
      <div className="launch__text">
        <div className="eyebrow eyebrow--light">Featured film</div>
        <h3>Creative Engine, launch film</h3>
        <p>
          A 42-second launch film for Creative Engine, the AI skill pack behind these ads. It takes a brief
          through references, generated visuals and layouts to the final edit. Written, designed and edited by me.
        </p>
      </div>
      <div className="launch__player">
        <video ref={ref} poster={M("launch", "wide.jpg")} {...NO_SAVE}
          autoPlay muted loop playsInline preload="metadata" />
        <button className="launch__sound" onClick={toggle}>
          {muted ? <><TbVolumeOff size={18} /> Play with sound</> : <><TbVolume size={18} /> Mute</>}
        </button>
      </div>
    </div>
  );
}

export default function Reel() {
  const [open, setOpen] = useState(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const nudge = useSlider(viewportRef, trackRef);
  return (
    <section className="reel" id="video">
      <div className="wrap">
        <div className="reel__head reveal">
          <div className="eyebrow eyebrow--light">Video & AI content</div>
          <h2 className="reel__title">Video editor &amp;<br />AI content creator</h2>
          <p className="reel__intro">
            Reels and posters made with Creative Engine, an AI skill pack for ad creative. I write
            the script, generate the visuals with AI, and design and edit the final piece.
          </p>
          <ul className="reel__tools">
            {TOOLS.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>

      <div className="reel__ticks" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} />)}</div>
      <div className="reel__viewport" ref={viewportRef}>
        <div className="reel__track" ref={trackRef}>
          {Array.from({ length: COPIES }, () => REEL).flat().map((item, i) => (
            <Strip key={`${item.id}-${i}`} item={item} onOpen={setOpen} />
          ))}
        </div>
      </div>
      <div className="reel__controls">
        <button className="reel__arrow" onClick={() => nudge(-1)} aria-label="Scroll left"><TbArrowLeft size={20} /></button>
        <p className="reel__hint">Drag or swipe to browse · click a strip to play it with sound</p>
        <button className="reel__arrow" onClick={() => nudge(1)} aria-label="Scroll right"><TbArrowRight size={20} /></button>
      </div>

      <div className="wrap">
        <LaunchFilm />
      </div>
      <MediaModal item={open} onClose={() => setOpen(null)} />
    </section>
  );
}

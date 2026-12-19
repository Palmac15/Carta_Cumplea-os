import { useEffect, useRef, useState } from "react";
import { IconArrowDown, IconArrowLeft, IconArrowRight, IconHeart } from "@tabler/icons-react";
import { LilyBackground } from "@/components/LilyBackground";

export function meta() { return [{ title: "Para Areli, con amor" }, { name: "description", content: "Una pequeña carta para celebrar tu día." }]; }

const photos = [
  { src: "/media/pareja-1.webp", caption: "Mi lugar favorito siempre será contigo." },
  { src: "/media/pareja-2.webp", caption: "Los instantes que valen una vida entera." },
  { src: "/media/pareja-3.webp", caption: "Y todos los recuerdos que nos faltan." },
  { src: "/media/pareja-4.webp", caption: "Cada día contigo guarda algo especial." },
  { src: "/media/pareja-5.webp", caption: "Nueve años de historias compartidas." },
  { src: "/media/pareja-6.webp", caption: "Siempre elijo seguir a tu lado." },
];

const songs = [
  "/media/¿Hasta Dónde Te Quiero.mp3",
  "/media/La petite fille de la mer (Remastered).mp3",
  "/media/Mac DeMarco My Kind Of Woman.mp3",
  "/media/The Killers - A White Demon Love Song.mp3",
  "/media/Turning Page.mp3",
];

function Photo({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [missing, setMissing] = useState(false);
  return missing ? <div className={`photo-fallback ${className}`}><IconHeart size={25} stroke={1} /><span>Un recuerdo para guardar aquí</span></div> : <img className={className} src={src} alt={alt} onError={() => setMissing(true)} />;
}

export default function HomeRoute() {
  const [phase, setPhase] = useState<"intro" | "revealing" | "closed" | "opening" | "open">("intro");
  const [slide, setSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const previousSong = useRef("");
  const fade = useRef<number>(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touch = useRef(0);

  useEffect(() => {
    document.documentElement.style.overflow = phase === "open" ? "" : "hidden";
    document.body.style.overflow = phase === "open" ? "" : "hidden";
    return () => { document.documentElement.style.overflow = ""; document.body.style.overflow = ""; };
  }, [phase]);
  useEffect(() => () => { cancelAnimationFrame(fade.current); if (timer.current) clearTimeout(timer.current); audio.current?.pause(); }, []);
  useEffect(() => {
    if (phase !== "open") return;
    const items = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); } }), { threshold: .12 });
    items.forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, [phase]);
  useEffect(() => {
    if (phase !== "open") return;
    const interval = window.setInterval(() => setSlide(current => (current + 1) % photos.length), 8000);
    return () => window.clearInterval(interval);
  }, [phase]);

  function revealCover() {
    if (phase !== "intro") return;
    setPhase("revealing");
    timer.current = setTimeout(() => setPhase(current => current === "revealing" ? "closed" : current), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 20 : 4600);
  }

  function openLetter() {
    if (phase !== "closed") return;
    setPhase("opening");
    const player = audio.current;
    const choices = songs.filter(song => song !== previousSong.current);
    const nextSong = choices[Math.floor(Math.random() * choices.length)] ?? songs[0]!;
    previousSong.current = nextSong;
    if (player) {
      player.src = nextSong;
      player.currentTime = 0;
      player.volume = 0;
      player.play().then(() => {
        setIsPlaying(true);
        const start = performance.now();
        const tick = (now: number) => { player.volume = Math.min(.65, .65 * (now - start) / 1800); if (now - start < 1800) fade.current = requestAnimationFrame(tick); };
        fade.current = requestAnimationFrame(tick);
      }).catch(() => setIsPlaying(false));
    }
    timer.current = setTimeout(() => setPhase("open"), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 20 : 4300);
  }
  function closeLetter() { cancelAnimationFrame(fade.current); if (audio.current) { audio.current.pause(); audio.current.currentTime = 0; } setIsPlaying(false); window.scrollTo({ top: 0, behavior: "smooth" }); setPhase("closed"); setSlide(0); }
  function toggleAudio() { const player = audio.current; if (!player) return; if (player.paused) { player.volume = .65; player.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false)); return; } player.pause(); setIsPlaying(false); }
  function changeSlide(n: number) { setSlide((n + photos.length) % photos.length); }

  return <div className={`letter-app ${phase !== "intro" ? "has-cover" : ""}`}>
    <LilyBackground />
    <div className="background-shade" />
    {phase === "intro" && <button className="flower-reveal-trigger" onClick={revealCover} aria-label="Toca para revelar la carta" />}
    <audio ref={audio} loop preload="auto" />
    {(phase === "opening" || phase === "open") && <button className="music-control" onClick={toggleAudio} aria-label={isPlaying ? "Pause" : "Play"}><span>{isPlaying ? "Pause" : "Play"}</span></button>}
    {(phase === "revealing" || phase === "closed" || phase === "opening") && <div className={`cover ${phase === "revealing" ? "is-revealing" : ""} ${phase === "opening" ? "is-opening" : ""}`}>
      <div className="cover-top"><span>UNA CARTA PARA TI</span><span>✳</span><span>HECHA CON AMOR</span></div>
      <div className="cover-content">
        <div className="cover-kicker"><span /> UN DÍA MUY ESPECIAL <span /></div>
        <h1>Para <em>Areli</em></h1>
        <p className="cover-subtitle">Hay palabras que merecen<br />un lugar especial.</p>
        <button className="envelope-button" onClick={openLetter} aria-label="Para Areli. Toca para abrir la carta">
          <span className="envelope-shadow" />
          <span className="envelope-back" />
          <span className="envelope-letter"><span>CON TODO MI AMOR</span><strong>Para ti, <i>Areli</i></strong><small>✳</small></span>
          <span className="envelope-front" />
          <span className="envelope-flap" />
          <span className="wax-seal"><IconHeart size={22} stroke={1.2} /></span>
        </button>
        <div className="open-caption"><span className="caption-line" /> PARA ARELI · TOCA PARA ABRIR <span className="caption-line" /></div>
      </div>
      <div className="cover-bottom"><span>UN PEQUEÑO DETALLE</span><span>✧</span><span>SOLO PARA TI</span></div>
    </div>}
    {phase === "open" && <main className="editorial">
      <section className="hero-section">
        <div className="hero-top">UNA CARTA PARA TI <span>✳</span> HECHA CON AMOR</div>
        <div className="hero-content"><span className="eyebrow">HOY CELEBRAMOS TU VIDA</span><h1>Feliz cumpleaños,<br /><em>Areli.</em></h1><div className="hero-rule" /><p>Hoy es tu día especial, pero cada día contigo es especial para mí.</p></div>
        <div className="scroll-hint">DESLIZA PARA DESCUBRIR <IconArrowDown size={16} stroke={1.2} /></div>
      </section>
      <section className="memories-section section-pad reveal"><div className="section-heading"><span>01 / NUESTROS RECUERDOS</span><span>✳</span></div><h2>Hay instantes<br /><em>que valen una vida entera.</em></h2><p className="section-intro">Un poquito de nosotros, guardado para siempre.</p>
        <div className="carousel" onTouchStart={e => { touch.current = e.touches[0]!.clientX; }} onTouchEnd={e => { const delta = e.changedTouches[0]!.clientX - touch.current; if (Math.abs(delta) > 40) changeSlide(slide + (delta < 0 ? 1 : -1)); }}>
          <div className="photo-frame">{photos.map((photo, i) => <Photo key={photo.src} src={photo.src} alt={`Recuerdo de pareja ${i + 1}`} className={`slide-photo ${i === slide ? "active" : ""}`} />)}<span className="photo-number">{String(slide + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}</span></div>
          <div className="carousel-bottom"><button onClick={() => changeSlide(slide - 1)} aria-label="Foto anterior"><IconArrowLeft size={18} stroke={1.2} /></button><p key={slide} className="carousel-caption">{photos[slide]!.caption}</p><button onClick={() => changeSlide(slide + 1)} aria-label="Foto siguiente"><IconArrowRight size={18} stroke={1.2} /></button></div>
          <div className="dots">{photos.map((_, i) => <button key={i} className={i === slide ? "selected" : ""} onClick={() => changeSlide(i)} aria-label={`Ir a foto ${i + 1}`} aria-current={i === slide ? "true" : undefined} />)}</div>
        </div>
      </section>
      <section className="note-section section-pad reveal"><div className="section-heading"><span>02 / UNAS PALABRAS PARA TI</span><span>✳</span></div><div className="note-card"><span className="note-star">✳</span><span className="eyebrow">DIRECTO DESDE MI CORAZÓN</span><h2>Mi pequeña <em>Areli,</em></h2><p>Un día como hoy, pero hace 21 años, una personita decidió hacer este día uno muy especial para todos nosotros. Esa personita eres tú, que con tu carisma, tu cariño y tu actitud siempre nos sacas una sonrisa, incluso en los momentos más difíciles.</p><p>Pareciera que fue hace 2 o 3 años que te conocí, pero no es así: llevamos 9 años conociéndonos. 9 años en los que siempre he estado enamorado de la misma persona: <strong className="note-highlight">TÚ</strong>. 9 años en los que el tiempo nos ha juntado y separado por distintas circunstancias, pero, aun así, nosotros siempre hemos decidido seguir juntos.</p><p>Espero que nunca dejes de ser quién <strong className="note-highlight">ERES</strong>, nunca olvides quién <strong className="note-highlight">ERES</strong> y lo importante que <strong className="note-highlight">ERES</strong> para todos nosotros. Te amaré todos los días de <strong className="note-highlight">MI VIDA ENTERA</strong>.</p><div className="signature">Con cariño,<span>"Tu rata"</span></div></div></section>
      <section className="dog-section section-pad reveal"><div className="section-heading"><span>03 / UNA SORPRESA MÁS</span><span>✳</span></div><h2>Alguien más quiere<br /><em>celebrarte.</em></h2><div className="dog-card"><Photo src="/media/perrito-cumple.webp" alt="La mascota de Areli" /><div><span>UN MENSAJITO ESPECIAL</span><p>¡Feliz cumpleaños, Masmi!</p><small>De parte de tu fan más peludito. ♡</small></div></div></section>
      <footer className="letter-footer reveal"><span className="footer-star">✳</span><p>Que este sea solo el comienzo<br />de un año <em>maravilloso.</em></p><span className="footer-love">HECHO CON MUCHO AMOR, PARA TI</span><button onClick={closeLetter}>VOLVER A CERRAR <span>↗</span></button><div className="footer-bottom">PARA ARELI <span>♡</span> SIEMPRE</div></footer>
    </main>}
  </div>;
}

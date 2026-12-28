"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";

const LINES = [
  "29 December 2005",
  "The world received a little moonlight.",
  "She grew. She dreamed. She had hard days too.",
  "And still, she kept shining.",
  "Today is for you, my friend.",
];
const M = [[0.27, 0.3], [0.33, 0.14], [0.5, 0.25], [0.67, 0.14], [0.73, 0.3]]; // her initial in stars

const NOTES = [
  ["✦", "For your hard days", "You don't have to be strong every minute."],
  ["☾", "For your dreams", "Slow steps still reach the summit."],
  ["❀", "From your friend", "I'm glad I get to cheer for you."],
];
const WISHES = ["Peace", "Success", "Good health", "Barakah", "Joy", "Courage"];
type Spark = { x: number; y: number; vx: number; vy: number; life: number; hue: number };

function Scene({ onStart }: { onStart: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [step, setStep] = useState(0);
  const [holding, setHolding] = useState(false);
  const done = step >= LINES.length;
  const [note, setNote] = useState(-1);
  const [wishes, setWishes] = useState(0);
  const sparks = useRef<Spark[]>([]);
  const lamps = useRef<{ x: number; y: number; word: string }[]>([]);
  const finale = useRef(false);
  const tilt = useRef(0);

  useEffect(() => { finale.current = done; }, [done]);

  const spark = (x: number, y: number, count: number, power: number, hue: number) => {
    for (let i = 0; i < count && sparks.current.length < 500; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = Math.random() * power;
      sparks.current.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue });
    }
  };
  const wish = (x: number, y: number) => {
    lamps.current = [...lamps.current.slice(-9), { x, y, word: WISHES[wishes % WISHES.length] }];
    setWishes(wishes + 1);
    spark(x, y, 24, 2.5, 40);
  };

  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setStep((s) => s + 1), 4200);
    return () => clearTimeout(id);
  }, [step, done]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext("2d")!;
    let w = 0, h = 0, frame = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => {
      const d = Math.min(window.devicePixelRatio, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = w * d;
      el.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    window.addEventListener("resize", size);
    const dot = (x: number, y: number, r: number, color: string, glow = 0) => {
      g.shadowBlur = glow;
      g.shadowColor = color;
      g.fillStyle = color;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.shadowBlur = 0;
    };
    const start = performance.now();
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const water = h * 0.76;
      const sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#030515");
      sky.addColorStop(0.6, "#1d1650");
      sky.addColorStop(0.76, "#6b3a78");
      sky.addColorStop(1, "#070a1c");
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);

      for (let band = 0; band < 3; band++) {
        const glow = g.createLinearGradient(0, h * 0.05, 0, h * 0.5);
        glow.addColorStop(0, "transparent");
        glow.addColorStop(0.5, ["rgba(80,255,200,0.09)", "rgba(150,110,255,0.11)", "rgba(255,120,190,0.08)"][band]);
        glow.addColorStop(1, "transparent");
        g.fillStyle = glow;
        g.beginPath();
        g.moveTo(0, h * 0.55);
        for (let x = 0; x <= w + 20; x += 20) g.lineTo(x, h * (0.14 + band * 0.06) + Math.sin(x * 0.008 + t * 0.4 + band * 2) * h * 0.05);
        g.lineTo(w, h * 0.55);
        g.fill();
      }

      for (let i = 0; i < 130; i++) {
        g.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.8 + i));
        dot((i * 137.5 + t * (i % 3)) % w, (i * 71.3) % water, (i % 3) * 0.5 + 0.4, "#ffffff");
      }
      g.globalAlpha = 1;

      // constellation draws itself
      const drawn = Math.max(0, Math.min(4, (t - 6) * 0.8));
      g.strokeStyle = "rgba(255,226,160,0.55)";
      g.beginPath();
      g.moveTo(M[0][0] * w, M[0][1] * h);
      for (let i = 1; i <= Math.ceil(drawn); i++) {
        const k = Math.min(1, drawn - (i - 1));
        const [ax, ay] = M[i - 1], [bx, by] = M[i];
        g.lineTo((ax + (bx - ax) * k) * w, (ay + (by - ay) * k) * h);
      }
      g.stroke();
      if (t > 6) M.forEach(([x, y], i) => dot(x * w, y * h, 3 + Math.sin(t * 2 + i), "#ffe2a0", 18));

      // moon rises, with reflection
      const rise = 1 - Math.pow(1 - Math.min(1, t / 9), 3);
      const r = Math.min(w, h) * 0.13;
      const mx = w / 2;
      const my = water + r - rise * (water - h * 0.42 + r);
      dot(mx, my, r, "#fff1cc", 70);
      [[-0.35, -0.2, 0.18], [0.3, 0.15, 0.24], [-0.1, 0.45, 0.12], [0.25, -0.45, 0.1]].forEach(([x, y, s]) =>
        dot(mx + x * r, my + y * r, s * r, "rgba(170,150,110,0.3)"));
      [["#241a4d", 0.13, 3, 6], ["#141036", 0.08, 5, 14]].forEach(([color, height, peaks, depth]) => {
        g.fillStyle = color as string;
        g.beginPath();
        g.moveTo(-30, water);
        for (let i = 0; i <= (peaks as number) * 2; i++) {
          g.lineTo((i / ((peaks as number) * 2)) * w + tilt.current * (depth as number), water - (i % 2 ? h * (height as number) * (0.7 + (i % 3) * 0.2) : 8));
        }
        g.lineTo(w + 30, water);
        g.fill();
      });
      g.fillStyle = "rgba(8,12,36,0.75)";
      g.fillRect(0, water, w, h - water);
      for (let i = 0; i < 14; i++) {
        const y = water + 8 + i * 9;
        const width = r * 2 * (1 - i / 18) * (0.7 + 0.3 * Math.sin(t * 2 + i));
        g.fillStyle = `rgba(255,236,190,${0.35 * rise * (1 - i / 15)})`;
        g.fillRect(mx - width / 2 + Math.sin(t + i) * 6, y, width, 2);
      }

      // lanterns, petals and a shooting star
      for (let i = 0; i < 12 && t > 10; i++) {
        const y = h - (((t - 10) * (18 + (i % 4) * 7) + i * 90) % (h + 60));
        const x = ((i * 0.618) % 1) * w + Math.sin(t + i) * 14;
        dot(x, y, 4 + (i % 3), "#ffb457", 24);
      }
      for (let i = 0; i < 24; i++) {
        const y = (t * (22 + (i % 5) * 6) + i * 67) % h;
        g.fillStyle = "rgba(255,170,195,0.6)";
        g.beginPath();
        g.ellipse((i * 97 + Math.sin(t + i) * 30 + w) % w, y, 5, 2.5, t + i, 0, Math.PI * 2);
        g.fill();
      }
      const s = (t % 7) / 1.2;
      if (s < 1) {
        g.strokeStyle = `rgba(255,255,255,${1 - s})`;
        g.beginPath();
        g.moveTo(w * s, h * 0.08 + s * h * 0.2);
        g.lineTo(w * s - 70, h * 0.08 + s * h * 0.2 - 22);
        g.stroke();
      }
      g.textAlign = "center";
      g.font = "italic 15px Georgia";
      lamps.current.forEach((l) => {
        l.y -= 0.7;
        const x = l.x + Math.sin(t + l.y * 0.02) * 8;
        g.shadowBlur = 25;
        g.shadowColor = "#ff9d3c";
        g.fillStyle = "#ffc46b";
        g.beginPath();
        g.roundRect(x - 9, l.y - 12, 18, 24, 7);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = "#fff3d0";
        g.fillText(l.word, x, l.y + 30);
      });

      if (finale.current && !calm && Math.random() < 0.025) {
        spark(w * (0.15 + Math.random() * 0.7), h * (0.1 + Math.random() * 0.25), 60, 3.5, Math.random() * 360);
      }
      sparks.current = sparks.current.filter((p) => p.life > 0);
      sparks.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.life -= 0.016;
        g.fillStyle = `hsla(${p.hue},95%,72%,${Math.max(0, p.life)})`;
        g.fillRect(p.x, p.y, 2.5, 2.5);
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", size);
    };
  }, []);

  const hold = () => {
    setHolding(true);
    timer.current = setTimeout(onStart, 1600);
  };
  const release = () => {
    setHolding(false);
    if (timer.current) clearTimeout(timer.current);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="fixed inset-0 select-none overflow-hidden text-center text-white">
        <canvas
          ref={canvas}
          className="h-full w-full touch-none"
          onPointerDown={(e) => wish(e.clientX, e.clientY)}
          onPointerMove={(e) => {
            tilt.current = e.clientX / window.innerWidth - 0.5;
            spark(e.clientX, e.clientY, 2, 1, 45);
          }}
        />

        {/* gold frame and chapter dots */}
        <div className="pointer-events-none absolute inset-3 rounded-[2rem] border border-amber-200/30" />
        <div className="pointer-events-none absolute inset-x-0 top-7 flex justify-center gap-2">
          {LINES.map((line, i) => (
            <motion.span key={line} className="h-1.5 rounded-full bg-amber-200" animate={{ width: i === step ? 24 : 6, opacity: i <= step ? 1 : 0.3 }} />
          ))}
        </div>
        <p className="pointer-events-none absolute inset-x-0 top-12 text-xs tracking-[0.25em] text-amber-100/70">
          {wishes ? `${wishes} WISH${wishes > 1 ? "ES" : ""} SENT` : "TAP THE SKY TO SEND A WISH"}
        </p>
        <div className="pointer-events-none absolute inset-x-0 top-[54%] flex justify-center px-8">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, y: 20, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(10px)" }} transition={{ duration: 1 }}>
              {done ? (
                <>
                  <motion.h1
                    className="bg-[linear-gradient(90deg,#f6d38b,#fff,#f9a8d4,#f6d38b)] bg-[length:200%] bg-clip-text font-serif text-4xl text-transparent"
                    animate={{ backgroundPosition: ["0% 50%", "200% 50%"] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                  >
                    Happy 21st, Momna
                  </motion.h1>
                  <p className="mt-3 font-serif italic text-white/80">Some friends make ordinary days feel lighter.</p>
                  <div className="pointer-events-auto mt-5 flex justify-center gap-4">
                    {NOTES.map(([icon, title], i) => (
                      <motion.button
                        key={title}
                        aria-label={title}
                        onClick={() => setNote(i)}
                        className="h-14 w-14 rounded-full border border-amber-200/60 bg-white/10 text-2xl text-amber-100 shadow-[0_0_24px_#f6d38b66] backdrop-blur"
                        animate={{ y: [0, -7, 0] }}
                        transition={{ duration: 2.4, delay: i * 0.3, repeat: Infinity }}
                        whileTap={{ scale: 0.85 }}
                      >
                        {icon}
                      </motion.button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="max-w-xs font-serif text-2xl drop-shadow-[0_2px_8px_black]">{LINES[step]}</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="absolute inset-x-0 bottom-[max(2rem,env(safe-area-inset-bottom))] flex justify-center">
          {done ? (
            <button
              className="relative min-h-12 touch-none overflow-hidden rounded-full border border-amber-200/70 bg-black/40 px-8 text-amber-100"
              onPointerDown={hold}
              onPointerUp={release}
              onPointerLeave={release}
              onPointerCancel={release}
              onClick={(e) => e.detail === 0 && onStart()}
              onContextMenu={(e) => e.preventDefault()}
            >
              <motion.span className="absolute inset-0 origin-left bg-amber-300/40" animate={{ scaleX: holding ? 1 : 0 }} transition={{ duration: holding ? 1.6 : 0.3 }} />
              <span className="relative">Hold to walk through your story</span>
            </button>
          ) : (
            <button className="min-h-11 px-6 text-sm text-white/50" onClick={() => setStep(LINES.length)}>Skip</button>
          )}
        </div>
        <AnimatePresence>
          {note >= 0 && (
            <motion.div className="absolute inset-0 flex items-center justify-center bg-black/70 p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setNote(-1)}>
              <motion.div initial={{ rotateY: 90, scale: 0.7 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: "spring", bounce: 0.3 }} className="w-full max-w-xs rounded-2xl border-2 border-amber-300 bg-[#fdf6e3] p-8 text-[#2b2140] shadow-[0_0_60px_#f6d38b88]">
                <p className="text-3xl">{NOTES[note][0]}</p>
                <h2 className="mt-2 font-serif text-xl">{NOTES[note][1]}</h2>
                <p className="mt-3 font-serif italic">{NOTES[note][2]}</p>
                <button className="mt-5 min-h-11 px-6 text-sm underline">Close</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}

// shows the opening first, then whatever is placed inside it
export default function Prologue({ onStart, children }: { onStart?: () => void; children?: ReactNode }) {
  const [started, setStarted] = useState(false);
  if (started && children) return <>{children}</>;
  return <Scene onStart={() => { setStarted(true); onStart?.(); }} />;
}
"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type EffectType = "portal" | "flashlight" | "sunset" | "ink" | "silk" | "burn";

// a sheet that is eaten away by spreading holes: burning paper, or blooming ink
function Dissolve({ burn, onDone }: { burn: boolean; onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    const w = (c.width = window.innerWidth);
    const h = (c.height = window.innerHeight);
    const spots = Array.from({ length: 16 }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h, d: i * 0.09 }));
    const max = Math.hypot(w, h) * 0.45;
    let frame = 0;
    const start = performance.now();
    const blob = (x: number, y: number, r: number) => {
      g.beginPath();
      for (let a = 0; a <= 6.3; a += 0.2) {
        const k = r * (1 + 0.12 * Math.sin(a * 7 + x) + 0.06 * Math.sin(a * 17));
        g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
      }
      g.fill();
    };
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      g.globalCompositeOperation = "source-over";
      g.fillStyle = burn ? "#efe2c4" : "#0b0a18";
      g.fillRect(0, 0, w, h);
      const radius = (d: number) => Math.max(0, t - d) ** 2 * max * 0.16;
      if (burn) {
        for (const [color, extra] of [["#6b3d1c", 34], ["#1c0d06", 18], ["#ff7a1a", 7]] as const) {
          g.fillStyle = color;
          spots.forEach((s) => radius(s.d) && blob(s.x, s.y, radius(s.d) + extra));
        }
      }
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "#000";
      spots.forEach((s) => radius(s.d) && blob(s.x, s.y, radius(s.d)));
      if (t < 4) frame = requestAnimationFrame(draw);
      else onDone();
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [burn, onDone]);
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}

export function ParticleText({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    const w = (c.width = window.innerWidth);
    const h = (c.height = 160);
    g.font = `bold ${Math.min(52, w / 9)}px Georgia`;
    g.textAlign = "center";
    g.fillText(text, w / 2, h / 2, w - 24);
    const data = g.getImageData(0, 0, w, h).data;
    const dots: { x: number; y: number; tx: number; ty: number }[] = [];
    for (let y = 0; y < h; y += 3)
      for (let x = 0; x < w; x += 3)
        if (data[(y * w + x) * 4 + 3] > 128) dots.push({ x: Math.random() * w, y: Math.random() * h, tx: x, ty: y });
    let frame = 0;
    const draw = () => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#ffe2a0";
      dots.forEach((d) => {
        d.x += (d.tx - d.x) * 0.045;
        d.y += (d.ty - d.y) * 0.045;
        g.fillRect(d.x + Math.random(), d.y + Math.random(), 2, 2);
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [text]);
  return <canvas ref={ref} aria-label={text} className="pointer-events-none fixed inset-x-0 top-6 z-30 w-full" />;
}

export default function Effect({ type }: { type: EffectType }) {
  const [done, setDone] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 45 });
  const finish = useRef(() => setDone(true)).current;
  const calm = useReducedMotion();
  if (done || calm) return null;
  const full = "pointer-events-none fixed inset-0 z-40";

  if (type === "burn" || type === "ink") return <Dissolve burn={type === "burn"} onDone={finish} />;

  if (type === "flashlight")
    return (
      <div
        className="fixed inset-0 z-40 touch-none"
        style={{ background: `radial-gradient(circle 130px at ${spot.x}% ${spot.y}%, transparent 30%, rgba(3,3,10,.97) 100%)` }}
        onPointerMove={(e) => setSpot({ x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 })}
      >
        <p className="pt-12 text-center text-sm text-amber-100">Move your finger to find the memories</p>
        <button onClick={finish} className="absolute inset-x-0 bottom-10 mx-auto min-h-11 w-48 rounded-full border border-amber-200/70 text-amber-100">
          Turn on the lights
        </button>
      </div>
    );

  if (type === "silk")
    return (
      <>
        {[-1, 1].map((side) => (
          <motion.div
            key={side}
            className="pointer-events-none fixed inset-y-0 z-40 w-[52%]"
            style={{ [side < 0 ? "left" : "right"]: 0, background: "repeating-linear-gradient(90deg,#6d1f45 0,#c4567e 22px,#f0a6bd 32px,#8c2d57 52px)" }}
            initial={{ x: 0 }}
            animate={{ x: `${side * 105}%`, skewY: side * 6 }}
            transition={{ delay: 0.5, duration: 2.2, ease: [0.7, 0, 0.2, 1] }}
            onAnimationComplete={finish}
          />
        ))}
      </>
    );

  if (type === "sunset")
    return (
      <motion.div
        className={full}
        style={{ background: "linear-gradient(#2d1b4e,#b4456b 45%,#ff9d5c 70%,#3a1c3c)" }}
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ delay: 2, duration: 1.5 }}
        onAnimationComplete={finish}
      >
        <motion.div className="mx-auto h-36 w-36 rounded-full bg-[#ffd27a] shadow-[0_0_90px_40px_#ff9d5c]" initial={{ y: "15vh" }} animate={{ y: "70vh" }} transition={{ duration: 3 }} />
      </motion.div>
    );

  return (
    <motion.div
      className={full}
      initial={{ scale: 0.05, opacity: 1 }}
      animate={{ scale: 6, opacity: 0 }}
      transition={{ duration: 2.4, ease: [0.7, 0, 0.3, 1] }}
      onAnimationComplete={finish}
    >
      <div className="h-full w-full" style={{ background: "repeating-radial-gradient(circle,transparent 0 18px,#f6d38b 20px 24px,#7c4dff 28px 34px,transparent 40px 52px)" }} />
    </motion.div>
  );
}
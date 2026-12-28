"use client";

import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import confetti from "canvas-confetti";
import { finale } from "./memories";

const STARS = Array.from({ length: 50 }, (_, i) => ({ left: (i * 37.7) % 100, top: (i * 61.3) % 60 }));
const TIERS = [
  { w: 240, h: 68, y: 0 },
  { w: 180, h: 60, y: 68 },
  { w: 118, h: 52, y: 128 },
];

export default function Finale({ onReplay }: { onReplay: () => void }) {
  const [blown, setBlown] = useState(false);
  const lines = finale.message.split("\n").filter((line) => line.trim());

  function blow() {
    if (blown) return;
    setBlown(true);
    [0.2, 0.5, 0.8].forEach((x) =>
      confetti({ particleCount: 60, spread: 90, origin: { x, y: 0.6 }, colors: ["#f6d38b", "#fff1dc", "#f4a6c1"], disableForReducedMotion: true }),
    );
  }

  const button = "min-h-11 rounded-full border border-amber-200/70 bg-black/30 px-8 text-amber-100";

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-dvh overflow-x-hidden bg-[linear-gradient(#070a1f,#2b1b4d_60%,#0b0a18)] px-6 pb-12 pt-44 text-center text-amber-50">
        {STARS.map((s, i) => (
          <motion.span key={i} className="absolute h-0.5 w-0.5 rounded-full bg-white" style={{ left: `${s.left}%`, top: `${s.top}%` }}
            animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 2 + (i % 4), repeat: Infinity }} />
        ))}
        {blown &&
          Array.from({ length: 12 }, (_, i) => (
            <motion.span key={i} className="pointer-events-none absolute top-full h-8 w-6 rounded-t-full rounded-b-md bg-gradient-to-b from-amber-100 to-orange-400 shadow-[0_0_24px_#ff9d3c]"
              style={{ left: `${(i * 29 + 4) % 92}%` }}
              animate={{ y: "-130vh", x: [0, 18, -14, 0], opacity: [0, 0.9, 0.9, 0] }}
              transition={{ duration: 11 + (i % 4) * 2, delay: i * 0.6, repeat: Infinity, ease: "linear" }} />
          ))}

        <section className="relative mx-auto flex max-w-sm flex-col items-center gap-7">
          <p className="text-xs tracking-[0.3em] text-amber-200/80">{finale.eyebrow}</p>

          <div className="relative h-64 w-64">
            <motion.div className="absolute inset-0 rounded-full bg-amber-300/25 blur-3xl" animate={{ opacity: blown ? 0.15 : [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: blown ? 0 : Infinity }} />
            <div className="absolute -inset-x-2 bottom-0 h-3 rounded-full bg-gradient-to-r from-amber-700 via-amber-200 to-amber-700" />
            {TIERS.map((t, n) => (
              <motion.div key={t.w} className="absolute left-1/2 overflow-hidden rounded-t-2xl bg-[linear-gradient(90deg,#c9ad8c,#fff6e8_35%,#f3dfc6_70%,#b89a7c)] shadow-lg"
                style={{ width: t.w, height: t.h, bottom: 10 + t.y, x: "-50%", zIndex: n }}
                initial={{ opacity: 0, y: -60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.35, type: "spring" }}>
                <div className="flex justify-around">
                  {Array.from({ length: t.w / 20 }, (_, i) => (
                    <span key={i} className="w-4 rounded-b-full bg-[#e9a0b4]" style={{ height: 10 + (i % 3) * 7 }} />
                  ))}
                </div>
                <div className="absolute inset-x-0 bottom-2 h-1.5 bg-gradient-to-r from-amber-600 via-amber-200 to-amber-600" />
              </motion.div>
            ))}
            {[-28, 0, 28].map((x, i) => (
              <div key={x} className="absolute bottom-[190px] z-10 h-10 w-2 rounded bg-gradient-to-b from-pink-200 to-pink-400" style={{ left: `calc(50% + ${x - 4}px)` }}>
                {blown ? (
                  <motion.span className="absolute -top-3 left-0 h-3 w-2 rounded-full bg-slate-300 blur-[2px]" animate={{ y: -50, opacity: [0.8, 0], scale: 2.5 }} transition={{ duration: 2.5, delay: i * 0.15 }} />
                ) : (
                  <motion.span className="absolute -left-1 -top-6 h-6 w-4 origin-bottom rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-gradient-to-t from-orange-500 via-amber-300 to-white shadow-[0_0_24px_8px_#ffb34799]"
                    animate={{ scaleY: [1, 1.25, 0.9, 1], rotate: [-4, 3, -2, -4] }} transition={{ duration: 0.8 + i * 0.1, repeat: Infinity }} />
                )}
              </div>
            ))}
          </div>

          <button type="button" onClick={blow} disabled={blown} className={button}>
            {blown ? finale.after : finale.blow}
          </button>

          {blown && (
            <>
              <div className="space-y-4 rounded-2xl border border-amber-200/30 bg-black/35 p-6 backdrop-blur">
                {lines.map((line, i) => (
                  <motion.p key={i} className="font-serif text-lg leading-8" initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: 1 + i * 1.4, duration: 1.2 }}>
                    {line}
                  </motion.p>
                ))}
              </div>
              <button type="button" onClick={onReplay} className={button}>{finale.replay}</button>
            </>
          )}
        </section>
      </main>
    </MotionConfig>
  );
}
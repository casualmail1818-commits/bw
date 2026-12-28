"use client";

import { FormEvent, useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { unlock } from "./memories";

// Riddles that lead to the passcode. Never write the passcode itself here.
const HINTS = [
  "I am your one true constant. You never chose me, yet I have never changed.",
  "The Earth has circled the Sun many times since. Find the day you started counting.",
  "Eight digits. Take the units of that first day and order them from smallest to largest.",
];
const TEASERS = [
  "A puzzle has been waiting for you…",
  "It was made for a brilliant mind.",
  "A girl who grew up bravely, and always found the answer.",
  "Can you solve it?",
];
const COMFORTS = [
  "The moon shed a tear. It has waited so long for you.",
  "It's okay. You never gave up as a little girl either.",
  "Take your time, brilliant one. I'm not going anywhere.",
];
const STARS = Array.from({ length: 70 }, (_, i) => ({ left: (i * 37.7) % 100, top: (i * 61.3) % 100, size: 1 + (i % 3) }));

export default function UnlockGate() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tries, setTries] = useState(0);
  const [typed, setTyped] = useState(0);
  const [teaser, setTeaser] = useState(0);
  const [open, setOpen] = useState(false);
  const [letters, setLetters] = useState<{ id: number }[]>([]);
  const [spot, setSpot] = useState({ x: 50, y: 30 });

  useEffect(() => {
    if (teaser >= TEASERS.length - 1) return;
    const id = setTimeout(() => setTeaser(teaser + 1), 3200);
    return () => clearTimeout(id);
  }, [teaser]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const passcode = String(new FormData(event.currentTarget).get("passcode") ?? "");

    try {
      const response = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? unlock.error);
        if (response.status === 401) setTries((n) => n + 1);
        setTyped(0);
        return;
      }
      setOpen(true);
      setTimeout(() => window.location.reload(), 2200);
    } catch (error) {
      if (error instanceof TypeError) return setError(unlock.networkError);
      if (error instanceof SyntaxError) return setError(unlock.invalidResponse);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main
        onPointerMove={(e) => setSpot({ x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 })}
        className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#05040b] px-6 py-10 text-center text-[#f8efdc]"
      >
        <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(circle 260px at ${spot.x}% ${spot.y}%, rgba(150,110,255,.22), transparent)` }} />
        {STARS.map((s, i) => (
          <motion.span key={i} className="absolute rounded-full bg-white" style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size }}
            animate={{ opacity: [0.1, 1, 0.1] }} transition={{ duration: 2 + (i % 5), delay: (i % 7) * 0.3, repeat: Infinity }} />
        ))}

        {/* wrong answer: the sky goes dim and blue for a moment */}
        {tries > 0 && (
          <motion.div key={`dim-${tries}`} className="pointer-events-none absolute inset-0 bg-[#0a1440]"
            initial={{ opacity: 0 }} animate={{ opacity: [0, 0.7, 0] }} transition={{ duration: 3.5 }} />
        )}

        {/* a moon hidden in shadow: each digit she types reveals more of it */}
        <div className="relative mb-8 h-32 w-32">
          <motion.div className="absolute -inset-6 rounded-full border border-dashed border-amber-200/40" animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }} />
          <motion.div className="absolute -inset-3 rounded-full border border-amber-200/20" animate={{ scale: [1, 1.15, 1], opacity: [0.8, 0.1, 0.8] }} transition={{ duration: 3, repeat: Infinity }} />
          <div className="relative h-full w-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_35%,#fffdf2,#e8cf93)] shadow-[0_0_60px_#f6d38b77]">
            <motion.div className="absolute inset-0 rounded-full bg-[#0b0918]" animate={{ x: open ? "110%" : `${18 + Math.min(typed, 10) * 7}%` }} transition={{ type: "spring", stiffness: 60 }} />
          </div>
        </div>

        <p className="relative text-[0.68rem] tracking-[0.4em] text-amber-200/70">{unlock.eyebrow}</p>
        <div className="relative mt-4 flex min-h-24 max-w-xs items-center">
          <AnimatePresence mode="wait">
            <motion.h1 key={teaser} className="font-serif text-3xl leading-snug" initial={{ opacity: 0, filter: "blur(14px)", y: 14 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }} exit={{ opacity: 0, filter: "blur(14px)" }} transition={{ duration: 0.9 }}>
              {TEASERS[teaser]}
            </motion.h1>
          </AnimatePresence>
        </div>

        <motion.form key={tries} onSubmit={submit} className="relative mt-4 w-full max-w-xs" animate={tries ? { x: [0, -12, 12, -8, 8, 0] } : {}}>
          <label htmlFor="passcode" className="sr-only">{unlock.label}</label>
          <input id="passcode" name="passcode" type="password" inputMode="numeric" autoComplete="off" required placeholder="✦ your answer ✦"
            onChange={(e) => {
              const value = e.target.value;
              if (value.length > typed) {
                setLetters((list) => [...list.slice(-12), { id: Date.now() }]);
              }
              setTyped(value.length);
            }}
            className="min-h-12 w-full rounded-full border border-amber-200/50 bg-white/5 px-4 text-center text-base tracking-[0.2em] outline-none backdrop-blur placeholder:text-amber-100/40 focus:shadow-[0_0_30px_#f6d38b66]" />
          <motion.button type="submit" disabled={loading || open} whileTap={{ scale: 0.95 }}
            className="mt-4 min-h-12 w-full rounded-full bg-gradient-to-r from-amber-300 via-amber-100 to-amber-300 text-sm tracking-[0.2em] text-[#1a1230] disabled:opacity-60">
            {loading ? unlock.loading : open ? "Brilliantly solved ✦" : "Solve the riddle"}
          </motion.button>
          <p aria-live="polite" className="mt-3 min-h-6 text-sm text-amber-200">{error}</p>
        </motion.form>

        {tries > 0 && !open && (
          <motion.p key={`comfort-${tries}`} initial={{ opacity: 0, filter: "blur(10px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ delay: 0.8, duration: 1.8 }}
            className="relative mb-4 max-w-xs font-serif text-lg text-sky-100">
            {COMFORTS[(tries - 1) % COMFORTS.length]}
          </motion.p>
        )}

        {tries > 0 && (
          <motion.p key={`hint-${Math.min(tries, HINTS.length)}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative max-w-xs font-serif italic text-white/75">
            Riddle {Math.min(tries, HINTS.length)} of {HINTS.length}: {HINTS[Math.min(tries, HINTS.length) - 1]}
          </motion.p>
        )}

        {/* wrong answer: rain falls while a heart breaks, then mends */}
        {tries > 0 && !open && (
          <div key={`scene-${tries}`} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {Array.from({ length: 45 }, (_, i) => (
              <motion.span key={i} className="absolute top-0 h-6 w-0.5 rounded-full bg-sky-200/70" style={{ left: `${(i * 23.3) % 100}%` }}
                initial={{ y: "-10vh", opacity: 0 }} animate={{ y: "110vh", opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.2 + (i % 4) * 0.25, delay: (i % 9) * 0.18, ease: "linear" }} />
            ))}
            {[-1, 1].map((side) => (
              <motion.span key={side} className="absolute left-1/2 top-1/3 -ml-16 w-32 text-[8rem] leading-none text-rose-400 drop-shadow-[0_0_30px_#fb7185]"
                style={{ clipPath: side < 0 ? "inset(-20% 50% -20% -20%)" : "inset(-20% -20% -20% 50%)" }}
                initial={{ x: 0, y: 0, rotate: 0, opacity: 0, scale: 0.3 }}
                animate={{ x: [0, 0, side * 45, side * 45, 0, 0], y: [0, 0, 30, 30, 0, -20], rotate: [0, 0, side * 22, side * 22, 0, 0], opacity: [0, 1, 1, 1, 1, 0], scale: [0.3, 1.1, 1, 1, 1.2, 1.4] }}
                transition={{ duration: 3.2, times: [0, 0.15, 0.35, 0.55, 0.75, 1] }}>
                ♥
              </motion.span>
            ))}
          </div>
        )}

        {open &&
          Array.from({ length: 40 }, (_, i) => (
            <motion.span key={i} className="pointer-events-none absolute left-1/2 top-1/2 text-amber-200" initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{ x: Math.cos(i) * (100 + (i % 7) * 40), y: Math.sin(i) * (100 + (i % 7) * 50), opacity: 0, rotate: 360 }} transition={{ duration: 1.6 }}>
              ✦
            </motion.span>
          ))}
        {open && <motion.div className="pointer-events-none absolute inset-0 bg-[#fff6dc]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 0.8 }} />}
        {letters.map((l, n) => (
          <motion.span key={l.id} className="pointer-events-none absolute bottom-1/3 font-serif text-3xl text-amber-200 drop-shadow-[0_0_12px_#f6d38b]"
            style={{ left: `${15 + ((l.id + n) % 70)}%` }} initial={{ opacity: 1, y: 0, scale: 0.5 }}
            animate={{ opacity: 0, y: -320, scale: 1.8, rotate: n % 2 ? 40 : -40 }} transition={{ duration: 2 }}>
            ✦
          </motion.span>
        ))}
      </main>
    </MotionConfig>
  );
}
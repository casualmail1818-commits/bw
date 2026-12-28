"use client";

import { useEffect, useState } from "react";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MotionValue } from "framer-motion";

const audit = {
  eyebrow: "CONFIDENTIAL · FOR ONE READER",
  title: "Audit 2026",
  subtitle: "Some entries are best read slowly",
  rows: [
    { label: "Opening balance", value: "More warmth than the books could hold." },
    { label: "Adjustment", value: "One season that cost more than it showed." },
    { label: "Outstanding", value: "A few words, still in draft." },
    { label: "Reserves", value: "Good wishes. Untouched." },
  ],
  conclusion: "Not every balance needs to be settled to be remembered.",
  seal: "AUDITED\nQUIETLY\n2026",
  continue: "ONE LAST WISH",
};

const RAIN_DROPS = Array.from({ length: 22 }, (_, index) => ({
  x: (index * 37.3 + 5) % 100,
  y: (index * 61.7 + 3) % 90,
  delay: (index % 7) * 0.31,
  duration: 1.6 + (index % 5) * 0.18,
}));

function DeskBackdrop({
  farX,
  farY,
  midX,
  midY,
  nearX,
  nearY,
  reducedMotion,
  rainCount,
}: {
  farX: MotionValue<number>;
  farY: MotionValue<number>;
  midX: MotionValue<number>;
  midY: MotionValue<number>;
  nearX: MotionValue<number>;
  nearY: MotionValue<number>;
  reducedMotion: boolean;
  rainCount: number;
}) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <motion.div
        style={{ x: farX, y: farY }}
        className="absolute inset-[-5%] bg-[radial-gradient(circle_at_16%_18%,rgba(244,190,100,.18),transparent_30%),linear-gradient(145deg,#182638,#0b111c_56%,#08090e)]"
      >
        <svg
          viewBox="0 0 360 760"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="windowGlass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2b4055" />
              <stop offset="55%" stopColor="#162638" />
              <stop offset="100%" stopColor="#09101b" />
            </linearGradient>
            <linearGradient id="rainLight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#dce8ee" stopOpacity=".45" />
              <stop offset="100%" stopColor="#a6b7c2" stopOpacity=".04" />
            </linearGradient>
          </defs>
          <rect x="18" y="42" width="124" height="368" rx="3" fill="url(#windowGlass)" />
          <rect x="28" y="52" width="104" height="348" fill="#0b1724" opacity=".78" />
          <path d="M80 52 V400 M28 190 H132 M28 310 H132" stroke="#6e8291" strokeOpacity=".28" strokeWidth="3" />
          {RAIN_DROPS.slice(0, rainCount).map((drop, index) => (
            <motion.line
              key={index}
              x1={28 + drop.x * 1.04}
              y1={52 + drop.y * 3.48}
              x2={25 + drop.x * 1.04}
              y2={72 + drop.y * 3.48}
              stroke="url(#rainLight)"
              strokeWidth="1"
              animate={
                reducedMotion
                  ? { opacity: 0.32 }
                  : { y: [0, 44], opacity: [0.1, 0.55, 0.1] }
              }
              transition={{
                duration: drop.duration,
                delay: drop.delay,
                repeat: reducedMotion ? 0 : Infinity,
                ease: "linear",
              }}
            />
          ))}
          <path d="M18 426 H142" stroke="#7d5b3d" strokeWidth="8" />
          <path d="M12 438 H148" stroke="#2c1d19" strokeWidth="10" />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: midX, y: midY }}
        className="absolute inset-x-[-6%] bottom-[-4%] h-[58%]"
      >
        <svg viewBox="0 0 420 460" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="deskWood" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7a4e35" />
              <stop offset="48%" stopColor="#4a3026" />
              <stop offset="100%" stopColor="#271b1c" />
            </linearGradient>
            <filter id="deskGrain">
              <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="21" result="noise" />
              <feBlend in="SourceGraphic" in2="noise" mode="soft-light" />
            </filter>
          </defs>
          <path d="M0 122 C106 95 242 116 420 76 L420 460 L0 460 Z" fill="url(#deskWood)" filter="url(#deskGrain)" />
          <path d="M0 138 C112 111 250 132 420 92" fill="none" stroke="#bd8357" strokeOpacity=".24" strokeWidth="2" />
          <path d="M0 174 C112 147 250 168 420 128" fill="none" stroke="#1b1415" strokeOpacity=".25" strokeWidth="2" />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute right-[7%] top-[10%] h-[34%] w-[34%]"
      >
        <svg viewBox="0 0 180 250" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id="lampGlow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#ffe3a1" stopOpacity=".72" />
              <stop offset="55%" stopColor="#d19a54" stopOpacity=".16" />
              <stop offset="100%" stopColor="#d19a54" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="91" cy="130" rx="76" ry="96" fill="url(#lampGlow)" />
          <path d="M82 214 L82 92" stroke="#5b402d" strokeWidth="8" strokeLinecap="round" />
          <path d="M82 93 C89 57 126 35 151 49" fill="none" stroke="#5b402d" strokeWidth="8" strokeLinecap="round" />
          <path d="M128 45 L164 61 L147 93 L113 76 Z" fill="#bf8a4b" />
          <path d="M52 216 H112" stroke="#5b402d" strokeWidth="9" strokeLinecap="round" />
          <ellipse cx="82" cy="105" rx="23" ry="12" fill="#ffe2a0" opacity=".52" />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute bottom-[7%] left-[8%] h-[16%] w-[22%]"
      >
        <svg viewBox="0 0 120 100" className="h-full w-full">
          <path d="M30 39 H82 V72 C82 84 72 91 56 91 C40 91 30 84 30 72 Z" fill="#d7b17a" />
          <path d="M82 48 C104 45 105 73 84 74" fill="none" stroke="#d7b17a" strokeWidth="8" />
          <motion.path
            d="M43 32 C36 19 48 15 42 2 M59 31 C52 18 64 14 58 1 M76 33 C69 20 81 16 75 3"
            fill="none"
            stroke="#f6d8aa"
            strokeWidth="2"
            strokeLinecap="round"
            animate={
              reducedMotion
                ? { opacity: 0.28 }
                : { opacity: [0.1, 0.55, 0.1], y: [2, -7, -14] }
            }
            transition={{
              duration: 2.8,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "easeOut",
            }}
          />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute bottom-[8%] right-[8%] h-[13%] w-[25%]"
      >
        <svg viewBox="0 0 150 85" className="h-full w-full">
          <rect x="13" y="12" width="124" height="64" rx="5" fill="#b9ad99" />
          <rect x="23" y="23" width="104" height="14" rx="2" fill="#2f3436" />
          {Array.from({ length: 12 }, (_, index) => (
            <rect
              key={index}
              x={25 + (index % 4) * 27}
              y={44 + Math.floor(index / 4) * 10}
              width="18"
              height="6"
              rx="1"
              fill="#5f625c"
            />
          ))}
          <path d="M8 76 L142 76" stroke="#e1c17d" strokeWidth="3" />
          <path d="M2 78 L128 46" stroke="#262427" strokeWidth="3" strokeLinecap="round" />
          <path d="M128 46 L143 42 L134 54 Z" fill="#9a713f" />
        </svg>
      </motion.div>
    </div>
  );
}

export default function AuditReport({ onNext }: { onNext: () => void }) {
  const [smallScreen, setSmallScreen] = useState(false);
  const reducedMotion = useReducedMotion() ?? false;
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 34, damping: 23, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 34, damping: 23, mass: 0.8 });
  const farX = useTransform(smoothX, [-1, 1], [5, -5]);
  const farY = useTransform(smoothY, [-1, 1], [3, -3]);
  const midX = useTransform(smoothX, [-1, 1], [12, -12]);
  const midY = useTransform(smoothY, [-1, 1], [7, -7]);
  const nearX = useTransform(smoothX, [-1, 1], [19, -19]);
  const nearY = useTransform(smoothY, [-1, 1], [11, -11]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 480px)");
    const update = () => setSmallScreen(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(
      Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1)),
    );
    pointerY.set(
      Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1)),
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <main
        onPointerMove={handlePointerMove}
        className="relative min-h-dvh overflow-x-hidden bg-[#0b111c] px-5 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+2rem)] text-[#352d35]"
      >
        <DeskBackdrop
          farX={farX}
          farY={farY}
          midX={midX}
          midY={midY}
          nearX={nearX}
          nearY={nearY}
          reducedMotion={reducedMotion}
          rainCount={smallScreen ? 10 : 22}
        />
        <section className="relative mx-auto flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-4rem)] max-w-md flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 24, rotateX: 7, rotateY: -12 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="relative bg-[#f3ead9] px-6 py-8 shadow-[0_30px_100px_rgba(0,0,0,.6)] sm:px-8"
            style={{ transformPerspective: 900 }}
          >
            <motion.div
              aria-hidden="true"
              initial={{ rotateY: 0, opacity: 1 }}
              animate={{ rotateY: -178, opacity: [1, 1, 0] }}
              transition={{
                duration: reducedMotion ? 0.15 : 1.18,
                delay: reducedMotion ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="pointer-events-none absolute inset-y-0 right-0 w-[56%] origin-left border-l border-[#9b835f]/35 bg-[linear-gradient(135deg,#f8efdc,#d9c9aa)] shadow-[12px_0_28px_rgba(91,67,45,.18)]"
              style={{ transformPerspective: 900 }}
            />
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[#bda06c]/45" />
            <p className="text-center text-[0.65rem] tracking-[0.32em] text-[#806a44]">
              {audit.eyebrow}
            </p>
            <h2 className="mt-4 text-center font-serif text-[clamp(2.5rem,11vw,4.25rem)] leading-none">
              {audit.title}
            </h2>
            <p className="mt-3 text-center text-xs tracking-[0.14em] text-[#806a44]">
              {audit.subtitle}
            </p>

            <div className="mt-8 border-y border-[#8d7958]/35">
              {audit.rows.map((row, index) => (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.7,
                    delay: 0.55 + index * 0.62,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="grid grid-cols-[0.85fr_1.15fr] gap-4 border-b border-[#8d7958]/20 py-4 last:border-b-0"
                >
                  <p className="font-serif text-lg">{row.label}</p>
                  <p className="text-right text-sm leading-6 text-[#5d4b50]">
                    {row.value}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 3.2, duration: 0.8 }}
              className="mt-7 text-center font-serif text-lg italic text-[#5d4b50]"
            >
              {audit.conclusion}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.55, rotate: -24 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              transition={{ delay: 3.8, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-7 flex h-24 w-24 items-center justify-center rounded-full border border-[#b09050] bg-[radial-gradient(circle,#d8bb79,#9b7438)] shadow-[0_0_30px_rgba(190,151,78,.25)]"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#f1dca9]/55 text-center">
                <p className="whitespace-pre-line text-[0.55rem] tracking-[0.18em] text-[#4d3821]">
                  {audit.seal}
                </p>
              </div>
            </motion.div>
          </motion.div>

          <motion.button
            type="button"
            onClick={onNext}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 4.35 }}
            className="mx-auto mt-7 min-h-11 touch-manipulation rounded-full border border-[#d7b86b]/45 px-7 py-3 text-sm tracking-[0.18em] text-[#f8efdc]"
          >
            {audit.continue}
          </motion.button>
        </section>
      </main>
    </MotionConfig>
  );
}
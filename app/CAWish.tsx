"use client";

import {
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MotionValue } from "framer-motion";
import { caWish } from "./memories";

function LetterTableBackdrop({
  farX,
  farY,
  nearX,
  nearY,
  reducedMotion,
}: {
  farX: MotionValue<number>;
  farY: MotionValue<number>;
  nearX: MotionValue<number>;
  nearY: MotionValue<number>;
  reducedMotion: boolean;
}) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <motion.div
        style={{ x: farX, y: farY }}
        className="absolute inset-[-6%] bg-[radial-gradient(circle_at_20%_12%,rgba(221,184,111,.18),transparent_28%),linear-gradient(145deg,#241e28,#15131c_60%,#08080d)]"
      >
        <svg
          viewBox="0 0 360 760"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="tableWood" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5e3d2e" />
              <stop offset="46%" stopColor="#35241f" />
              <stop offset="100%" stopColor="#171216" />
            </linearGradient>
            <filter id="tableGrain">
              <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="4" seed="32" result="noise" />
              <feBlend in="SourceGraphic" in2="noise" mode="soft-light" />
            </filter>
          </defs>
          <rect width="360" height="760" fill="url(#tableWood)" filter="url(#tableGrain)" />
          <path d="M0 136 C108 112 246 154 360 123" fill="none" stroke="#b98960" strokeOpacity=".16" />
          <path d="M0 500 C118 466 240 519 360 485" fill="none" stroke="#100d11" strokeOpacity=".28" />
          <path d="M0 542 C118 508 240 561 360 527" fill="none" stroke="#100d11" strokeOpacity=".18" />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute left-[4%] top-[8%] h-[31%] w-[31%]"
      >
        <svg viewBox="0 0 150 210" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id="candleGlow" cx="50%" cy="45%" r="58%">
              <stop offset="0%" stopColor="#f9d690" stopOpacity=".78" />
              <stop offset="48%" stopColor="#c7854a" stopOpacity=".16" />
              <stop offset="100%" stopColor="#c7854a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="76" cy="104" rx="72" ry="98" fill="url(#candleGlow)" />
          <rect x="53" y="87" width="47" height="91" rx="5" fill="#ead5ac" />
          <rect x="57" y="91" width="39" height="83" rx="3" fill="#f5e6c7" />
          <path d="M75 87 C72 73 84 66 76 48 C94 68 90 80 75 87 Z" fill="#efb85f" />
          <motion.path
            d="M76 84 C72 73 82 66 77 55 C88 68 85 77 76 84 Z"
            fill="#fff3b1"
            animate={
              reducedMotion
                ? { scale: 1 }
                : {
                    scale: [0.82, 1.14, 0.9, 1],
                    x: [0, 1.5, -1, 0],
                  }
            }
            transition={{
              duration: 1.15,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
          />
          <path d="M50 179 H103" stroke="#ad7b4d" strokeWidth="7" strokeLinecap="round" />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute bottom-[5%] right-[1%] h-[34%] w-[38%]"
      >
        <svg viewBox="0 0 190 220" className="h-full w-full">
          <path d="M22 180 C72 126 93 82 114 25" fill="none" stroke="#6f7455" strokeWidth="3" />
          <path d="M47 151 C26 134 20 110 28 92 C49 104 59 125 47 151 Z" fill="#8a8068" opacity=".74" />
          <path d="M70 120 C47 102 43 76 54 60 C72 75 83 96 70 120 Z" fill="#b09c83" opacity=".62" />
          <path d="M91 88 C69 71 68 47 82 31 C98 48 105 69 91 88 Z" fill="#8a8068" opacity=".64" />
          <g transform="translate(116 24)">
            <ellipse cx="0" cy="0" rx="10" ry="24" fill="#b88f78" opacity=".64" transform="rotate(0)" />
            <ellipse cx="0" cy="0" rx="10" ry="24" fill="#d0b09a" opacity=".62" transform="rotate(55)" />
            <ellipse cx="0" cy="0" rx="10" ry="24" fill="#9d786e" opacity=".58" transform="rotate(110)" />
            <circle r="8" fill="#d6b96f" opacity=".72" />
          </g>
          <g transform="translate(49 186)">
            <ellipse cx="0" cy="0" rx="8" ry="19" fill="#9a8b75" opacity=".58" transform="rotate(20)" />
            <ellipse cx="0" cy="0" rx="8" ry="19" fill="#c5aa96" opacity=".56" transform="rotate(85)" />
            <ellipse cx="0" cy="0" rx="8" ry="19" fill="#776c5c" opacity=".56" transform="rotate(150)" />
          </g>
        </svg>
      </motion.div>

      <motion.div
        style={{ x: farX, y: farY }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_22%_20%,rgba(245,208,127,.16),transparent_30%)]"
      />
    </div>
  );
}

export default function CAWish({ onNext }: { onNext: () => void }) {
  const reducedMotion = useReducedMotion() ?? false;
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 34, damping: 23, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 34, damping: 23, mass: 0.8 });
  const farX = useTransform(smoothX, [-1, 1], [5, -5]);
  const farY = useTransform(smoothY, [-1, 1], [3, -3]);
  const nearX = useTransform(smoothX, [-1, 1], [18, -18]);
  const nearY = useTransform(smoothY, [-1, 1], [10, -10]);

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
        className="relative min-h-dvh overflow-x-hidden bg-[#15131c] px-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+2rem)] text-[#352d35]"
      >
        <LetterTableBackdrop
          farX={farX}
          farY={farY}
          nearX={nearX}
          nearY={nearY}
          reducedMotion={reducedMotion}
        />
        <section className="relative mx-auto flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-4rem)] max-w-md flex-col items-center justify-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 26, rotateZ: -1.2 }}
            animate={{ opacity: 1, y: 0, rotateZ: 0 }}
            transition={{ duration: reducedMotion ? 0.15 : 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-sm bg-[linear-gradient(135deg,#f6edda,#ded0b5)] px-6 py-8 shadow-[0_28px_90px_rgba(0,0,0,.62)]"
          >
            <div aria-hidden="true" className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_25%_18%,rgba(115,86,57,.24)_0_1px,transparent_1.4px)] bg-[length:8px_8px]" />
            <div aria-hidden="true" className="absolute inset-x-5 top-5 h-px bg-gradient-to-r from-transparent via-[#9a7d54]/45 to-transparent" />
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative text-[0.68rem] tracking-[0.34em] text-[#806a44]"
            >
              {caWish.eyebrow}
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18, duration: 0.9 }}
              className="relative mt-5 whitespace-pre-line font-serif text-[clamp(3rem,13vw,5.2rem)] leading-[1.05] text-[#352d35]"
            >
              {caWish.title}
            </motion.h2>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.55, duration: 0.9 }}
              className="relative mx-auto mt-7 h-px w-16 bg-[#b09050]/55"
            />
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.9 }}
              className="relative mt-7 max-w-sm font-serif text-xl leading-8 text-[#4f4148]"
            >
              {caWish.note}
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.45, duration: 0.8 }}
              className="relative mt-5 max-w-sm text-sm leading-7 text-[#66545b]"
            >
              {caWish.support}
            </motion.p>
            <motion.button
              type="button"
              onClick={onNext}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              className="relative mt-8 min-h-11 touch-manipulation rounded-full border border-[#8e7147]/45 px-7 py-3 text-sm tracking-[0.18em] text-[#352d35]"
            >
              {caWish.continue}
            </motion.button>
          </motion.div>
        </section>
      </main>
    </MotionConfig>
  );
}

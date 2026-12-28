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
import { openingBalance } from "./memories";

const FAIRY_LIGHTS = Array.from({ length: 12 }, (_, index) => ({
  x: 7 + index * 7.9,
  y: 27 + Math.sin(index * 0.72) * 9,
  delay: index * 0.24,
}));

function ChildhoodBackdrop({
  farX,
  farY,
  nearX,
  nearY,
  reducedMotion,
  lightCount,
}: {
  farX: MotionValue<number>;
  farY: MotionValue<number>;
  nearX: MotionValue<number>;
  nearY: MotionValue<number>;
  reducedMotion: boolean;
  lightCount: number;
}) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <motion.div
        style={{ x: farX, y: farY }}
        className="absolute inset-[-5%] bg-[radial-gradient(circle_at_22%_18%,rgba(235,190,126,.34),transparent_30%),linear-gradient(155deg,#3a2631_0%,#241a29_48%,#130f19_100%)]"
      >
        <svg
          viewBox="0 0 360 760"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-45"
        >
          <defs>
            <linearGradient id="childWall" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9a5f54" />
              <stop offset="45%" stopColor="#6d4150" />
              <stop offset="100%" stopColor="#342039" />
            </linearGradient>
            <filter id="wallGrain">
              <feTurbulence
                type="fractalNoise"
                baseFrequency=".045"
                numOctaves="3"
                seed="11"
                result="noise"
              />
              <feBlend in="SourceGraphic" in2="noise" mode="soft-light" />
            </filter>
          </defs>
          <rect width="360" height="760" fill="url(#childWall)" filter="url(#wallGrain)" />
          <path d="M0 590 C94 550 210 623 360 562 L360 760 L0 760 Z" fill="#150f1a" opacity=".46" />
          <path d="M0 640 C102 600 238 664 360 610" fill="none" stroke="#d6a85e" strokeOpacity=".12" />
          <path d="M0 660 C102 620 238 684 360 630" fill="none" stroke="#d6a85e" strokeOpacity=".08" />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute inset-x-[-8%] top-[8%] h-[44%]"
      >
        <svg viewBox="0 0 420 300" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <filter id="lightGlow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M14 30 C106 98 196 124 318 74 C354 59 385 35 406 14"
            fill="none"
            stroke="#4f392f"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {FAIRY_LIGHTS.slice(0, lightCount).map((light, index) => (
            <g key={index}>
              <line
                x1={light.x * 4.2}
                y1={light.y * 2.8}
                x2={light.x * 4.2}
                y2={light.y * 2.8 + 18}
                stroke="#4f392f"
                strokeWidth="1"
              />
              <motion.circle
                cx={light.x * 4.2}
                cy={light.y * 2.8 + 25}
                r="5"
                fill="#f6d28a"
                filter="url(#lightGlow)"
                animate={
                  reducedMotion
                    ? { opacity: 0.72 }
                    : { opacity: [0.42, 1, 0.42], scale: [0.82, 1.12, 0.82] }
                }
                transition={{
                  duration: 2.6,
                  delay: light.delay,
                  repeat: reducedMotion ? 0 : Infinity,
                  ease: "easeInOut",
                }}
              />
            </g>
          ))}
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute bottom-0 left-0 right-0 h-[22%] bg-[linear-gradient(180deg,transparent,#09080d_75%)]"
      />
    </div>
  );
}

export default function OpeningBalance({ onNext }: { onNext: () => void }) {
  const [smallScreen, setSmallScreen] = useState(false);
  const reducedMotion = useReducedMotion() ?? false;
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 34, damping: 23, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 34, damping: 23, mass: 0.8 });
  const farX = useTransform(smoothX, [-1, 1], [5, -5]);
  const farY = useTransform(smoothY, [-1, 1], [3, -3]);
  const nearX = useTransform(smoothX, [-1, 1], [16, -16]);
  const nearY = useTransform(smoothY, [-1, 1], [9, -9]);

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
        className="relative min-h-dvh overflow-x-hidden bg-[#241a29] px-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+2rem)] text-[#f8efdc]"
      >
        <ChildhoodBackdrop
          farX={farX}
          farY={farY}
          nearX={nearX}
          nearY={nearY}
          reducedMotion={reducedMotion}
          lightCount={smallScreen ? 8 : 12}
        />
        <section className="relative mx-auto flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-4rem)] max-w-md flex-col items-center justify-center text-center">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[0.68rem] tracking-[0.34em] text-[#d9c59b]/70"
          >
            {openingBalance.eyebrow}
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="mt-4 font-serif text-[clamp(2.8rem,12vw,4.8rem)] leading-none"
          >
            {openingBalance.title}
          </motion.h2>

          <div className="relative mt-10 h-[19rem] w-full">
            <motion.figure
              initial={{ opacity: 0, rotate: -8, x: -30 }}
              animate={{ opacity: 1, rotate: -4, x: 0 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-[3%] top-2 w-[73%] bg-[#eee5d3] p-2 pb-10 shadow-[0_18px_65px_rgba(0,0,0,.55)]"
            >
              <motion.span
                aria-hidden="true"
                className="absolute left-1/2 top-[-0.9rem] h-5 w-9 -translate-x-1/2 rounded-sm border border-[#5e3b24] bg-[linear-gradient(180deg,#9b6a3d,#57331f)] shadow-[0_3px_8px_rgba(0,0,0,.45)]"
              />
              <span aria-hidden="true" className="absolute left-1/2 top-[-1.15rem] h-5 w-px -translate-x-1/2 bg-[#2c1a12]" />
              <div className="overflow-hidden">
                <motion.img
                  src="/api/photos/child.jpg"
                  alt=""
                  className="h-[13rem] w-full object-cover"
                  animate={{ scale: [1, 1.09], x: [0, 5] }}
                  transition={{ duration: 14, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                />
              </div>
              <figcaption className="pt-3 font-serif text-sm italic text-[#2a2430]">
                {openingBalance.caption}
              </figcaption>
            </motion.figure>

            <motion.figure
              initial={{ opacity: 0, rotate: 9, x: 30 }}
              animate={{ opacity: 1, rotate: 5, x: 0 }}
              transition={{ duration: 1.1, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 right-[2%] w-[58%] bg-[#eee5d3] p-2 pb-8 shadow-[0_18px_65px_rgba(0,0,0,.55)]"
            >
              <motion.span
                aria-hidden="true"
                className="absolute left-1/2 top-[-0.9rem] h-5 w-9 -translate-x-1/2 rounded-sm border border-[#5e3b24] bg-[linear-gradient(180deg,#9b6a3d,#57331f)] shadow-[0_3px_8px_rgba(0,0,0,.45)]"
              />
              <span aria-hidden="true" className="absolute left-1/2 top-[-1.15rem] h-5 w-px -translate-x-1/2 bg-[#2c1a12]" />
              <div className="overflow-hidden">
                <motion.img
                  src="/api/photos/child1.jpg"
                  alt=""
                  className="h-[10rem] w-full object-cover"
                  animate={{ scale: [1.06, 1], x: [-4, 0] }}
                  transition={{ duration: 16, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                />
              </div>
            </motion.figure>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8 max-w-xs text-sm leading-7 text-[#f8efdc]/65"
          >
            {openingBalance.note}
          </motion.p>
          <motion.button
            type="button"
            onClick={onNext}
            whileTap={{ scale: 0.97 }}
            className="mt-7 min-h-11 touch-manipulation rounded-full border border-[#d7b86b]/45 px-7 py-3 text-sm tracking-[0.18em]"
          >
            {openingBalance.continue}
          </motion.button>
        </section>
      </main>
    </MotionConfig>
  );
}

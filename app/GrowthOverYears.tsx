"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  PanInfo,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MotionValue } from "framer-motion";
import { growth } from "./memories";

const SUN_DUST = Array.from({ length: 24 }, (_, index) => ({
  left: (index * 41.7 + 4) % 100,
  top: (index * 57.3 + 12) % 88,
  size: 1 + (index % 3),
  delay: (index % 8) * 0.34,
  duration: 8 + (index % 5) * 1.1,
}));

function SunriseBackdrop({
  farX,
  farY,
  midX,
  midY,
  nearX,
  nearY,
  reducedMotion,
  dustCount,
}: {
  farX: MotionValue<number>;
  farY: MotionValue<number>;
  midX: MotionValue<number>;
  midY: MotionValue<number>;
  nearX: MotionValue<number>;
  nearY: MotionValue<number>;
  reducedMotion: boolean;
  dustCount: number;
}) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <motion.div
        style={{ x: farX, y: farY }}
        className="absolute inset-[-5%] bg-[radial-gradient(circle_at_50%_17%,rgba(255,219,146,.82),rgba(199,143,96,.28)_24%,transparent_46%),linear-gradient(180deg,#6d4c59_0%,#3e3147_48%,#17121f_100%)]"
      >
        <svg
          viewBox="0 0 360 760"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <radialGradient id="sunriseCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff5c9" />
              <stop offset="42%" stopColor="#f2c572" />
              <stop offset="100%" stopColor="#be7f52" stopOpacity=".2" />
            </radialGradient>
            <linearGradient id="rayGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffe9ad" stopOpacity=".48" />
              <stop offset="100%" stopColor="#f1bb72" stopOpacity="0" />
            </linearGradient>
            <filter id="sunGlow" x="-120%" y="-120%" width="340%" height="340%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          <circle cx="180" cy="128" r="86" fill="#e5b269" opacity=".18" filter="url(#sunGlow)" />
          <circle cx="180" cy="128" r="43" fill="url(#sunriseCore)" />
          <path d="M180 128 L20 410 L92 410 Z" fill="url(#rayGradient)" opacity=".38" />
          <path d="M180 128 L126 445 L210 445 Z" fill="url(#rayGradient)" opacity=".28" />
          <path d="M180 128 L292 425 L344 425 Z" fill="url(#rayGradient)" opacity=".34" />
          <path d="M180 128 L352 312 L366 336 Z" fill="url(#rayGradient)" opacity=".22" />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: midX, y: midY }}
        className="absolute inset-x-[-8%] bottom-[16%] h-[45%]"
      >
        <svg viewBox="0 0 420 360" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0 185 C56 128 108 126 164 164 C214 198 262 108 326 137 C367 155 392 187 420 162 L420 360 L0 360 Z"
            fill="#6d5263"
            opacity=".72"
          />
          <path
            d="M0 229 C62 174 116 203 175 179 C244 150 295 198 352 174 C383 161 404 168 420 187 L420 360 L0 360 Z"
            fill="#4c3c4d"
            opacity=".9"
          />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute inset-x-[-10%] bottom-[-5%] h-[38%]"
      >
        <svg viewBox="0 0 420 280" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0 82 C71 30 119 66 177 48 C234 31 280 87 340 59 C374 44 400 50 420 70 L420 280 L0 280 Z"
            fill="#211b2b"
          />
          <path
            d="M0 146 C76 99 126 134 188 112 C252 89 303 145 365 118 C390 107 407 112 420 126 L420 280 L0 280 Z"
            fill="#15121c"
          />
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute inset-0"
      >
        {SUN_DUST.slice(0, dustCount).map((dust, index) => (
          <motion.span
            key={index}
            className="absolute rounded-full bg-[#ffe4a5]"
            style={{
              left: `${dust.left}%`,
              top: `${dust.top}%`,
              width: dust.size,
              height: dust.size,
              boxShadow: "0 0 8px rgba(255,228,165,.72)",
            }}
            animate={
              reducedMotion
                ? { opacity: 0.34 }
                : {
                    opacity: [0.12, 0.72, 0.12],
                    y: [0, -24, 0],
                    x: [0, index % 2 === 0 ? 8 : -8, 0],
                  }
            }
            transition={{
              duration: dust.duration,
              delay: dust.delay,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </motion.div>
    </div>
  );
}

export default function GrowthOverYears({
  onNext,
}: {
  onNext: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [smallScreen, setSmallScreen] = useState(false);
  const reducedMotion = useReducedMotion() ?? false;
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 34, damping: 23, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 34, damping: 23, mass: 0.8 });
  const farX = useTransform(smoothX, [-1, 1], [5, -5]);
  const farY = useTransform(smoothY, [-1, 1], [3, -3]);
  const midX = useTransform(smoothX, [-1, 1], [11, -11]);
  const midY = useTransform(smoothY, [-1, 1], [7, -7]);
  const nearX = useTransform(smoothX, [-1, 1], [18, -18]);
  const nearY = useTransform(smoothY, [-1, 1], [10, -10]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 480px)");
    const update = () => setSmallScreen(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  function move(step: number) {
    setDirection(step);
    setIndex((current) => (current + step + growth.cards.length) % growth.cards.length);
  }

  function dragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (Math.abs(info.offset.x) > 72 || Math.abs(info.velocity.x) > 700) {
      move(info.offset.x < 0 ? 1 : -1);
    }
  }

  const card = growth.cards[index];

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
        className="relative min-h-dvh overflow-x-hidden bg-[#17121f] px-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+2rem)] text-[#f8efdc]"
      >
        <SunriseBackdrop
          farX={farX}
          farY={farY}
          midX={midX}
          midY={midY}
          nearX={nearX}
          nearY={nearY}
          reducedMotion={reducedMotion}
          dustCount={smallScreen ? 10 : 24}
        />
        <section className="relative mx-auto flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-4rem)] max-w-md flex-col items-center justify-center text-center">
          <p className="text-[0.68rem] tracking-[0.34em] text-[#d9c59b]/70">
            {growth.eyebrow}
          </p>
          <h2 className="mt-4 font-serif text-[clamp(2.8rem,12vw,4.8rem)] leading-none">
            {growth.title}
          </h2>

          <div className="relative mt-12 h-[25rem] w-full touch-pan-y">
            {[2, 1, 0].map((offset) => {
              const cardIndex =
                (index + offset) % growth.cards.length;
              const cardData = growth.cards[cardIndex];
              const isTop = offset === 0;

              return (
                <motion.div
                  key={`${cardIndex}-${offset}`}
                  drag={isTop ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={isTop ? dragEnd : undefined}
                  initial={false}
                  animate={{
                    scale: 1 - offset * 0.055,
                    y: offset * 14,
                    rotate: offset === 0 ? 0 : offset === 1 ? 3 : -3,
                    opacity: 1 - offset * 0.16,
                    zIndex: 10 - offset,
                  }}
                  transition={{ type: "spring", stiffness: 220, damping: 25 }}
                  className="absolute inset-x-[7%] top-0 h-[22rem] select-none bg-[#eee5d3] p-3 pb-12 shadow-[0_24px_80px_rgba(0,0,0,.65)]"
                  style={{ transformPerspective: 900 }}
                >
                  <div className="h-[17.5rem] overflow-hidden">
                    <motion.img
                      src={cardData.photo}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain"
                      animate={{
                        scale: [1, 1.02],
                        x: [0, cardIndex % 2 === 0 ? 8 : -8],
                      }}
                      transition={{
                        duration: 12,
                        repeat: Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut",
                      }}
                    />
                  </div>
                  <p className="mt-4 font-serif text-lg italic text-[#302735]">
                    {cardData.caption}
                  </p>
                </motion.div>
              );
            })}

            <AnimatePresence custom={direction} mode="popLayout">
              <motion.div
                key={index}
                custom={direction}
                initial={{ opacity: 0, x: direction * 120, rotate: direction * 7 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                exit={{ opacity: 0, x: direction * -120, rotate: direction * -7 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-x-[7%] top-0 h-[22rem]"
              />
            </AnimatePresence>
          </div>

          <p className="mt-5 min-h-12 max-w-xs text-sm leading-7 text-[#f8efdc]/65">
            {card.note}
          </p>
          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => move(-1)}
              className="min-h-11 min-w-11 touch-manipulation rounded-full border border-[#d7b86b]/45 text-lg"
              aria-label={growth.previous}
            >
              ←
            </button>
            <p className="text-xs tracking-[0.22em] text-[#d9c59b]/70">
              {index + 1} / {growth.cards.length}
            </p>
            <button
              type="button"
              onClick={() => move(1)}
              className="min-h-11 min-w-11 touch-manipulation rounded-full border border-[#d7b86b]/45 text-lg"
              aria-label={growth.nextCard}
            >
              →
            </button>
          </div>
          <button
            type="button"
            onClick={onNext}
            className="mt-6 min-h-11 touch-manipulation rounded-full border border-[#d7b86b]/45 px-7 py-3 text-sm tracking-[0.18em]"
          >
            {growth.continue}
          </button>
        </section>
      </main>
    </MotionConfig>
  );
}

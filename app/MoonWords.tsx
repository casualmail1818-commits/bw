import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";

const NOTES = [
  "Even the moon takes time to become full.",
  "You are allowed to rest. The moon has quiet nights too.",
  "Some days you shine in part. You are still whole.",
  "May Allah fill your path with light.",
  "One paper, one page, one step at a time.",
];

export default function MoonWords({ line }: { line: string }) {
  const [n, setN] = useState(-1);
  const text = n < 0 ? line : NOTES[n % NOTES.length];

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex w-full flex-col items-center gap-5">
        <p
          key={text}
          className="max-w-xs font-serif text-2xl text-white drop-shadow-[0_2px_8px_black]"
        >
          {text.split(" ").map((word, i) => (
            <span key={i}>
              <motion.span
                className="mr-2 inline-block"
                initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: i * 0.2, duration: 0.7 }}
              >
                {word}
              </motion.span>{" "}
            </span>
          ))}
        </p>

        <button
          className="pointer-events-auto min-h-11 px-4 text-amber-200 underline"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setN(n + 1)}
        >
          Ask the moon
        </button>
      </div>
    </MotionConfig>
  );
}

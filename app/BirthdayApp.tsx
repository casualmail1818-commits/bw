"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import OpeningBalance from "./OpeningBalance";
import GrowthOverYears from "./GrowthOverYears";
import AuditReport from "./AuditReport";
import CAWish from "./CAWish";
import Finale from "./Finale";
import Effect, { ParticleText, type EffectType } from "./Effects";

const Sunrise = dynamic(() => import("./Sunrise"), { ssr: false });
const EFFECTS: EffectType[] = ["portal", "flashlight", "sunset", "ink", "silk", "burn"];

export default function BirthdayApp() {
  const searchParams = useSearchParams();
  const [i, setI] = useState(searchParams.get("scene") === "openingBalance" ? 1 : 0);
  const next = () => setI((n) => (n + 1) % EFFECTS.length);
  const scenes = [
    <Sunrise key="walk" onDone={next} />,
    <OpeningBalance key="childhood" onNext={next} />,
    <GrowthOverYears key="growth" onNext={next} />,
    <AuditReport key="audit" onNext={next} />,
    <CAWish key="wish" onNext={next} />,
    <Finale key="finale" onReplay={next} />,
  ];

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="min-h-dvh w-full">
          {scenes[i]}
        </motion.div>
      </AnimatePresence>
      <Effect key={i} type={EFFECTS[i]} />
      {i === 5 && <ParticleText text="Happy Birthday Momna" />}
    </>
  );
}
"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import Prologue from "../Prologue";

const Sunrise = dynamic(() => import("../Sunrise"), { ssr: false });

export default function Page() {
  const [started, setStarted] = useState(false);
  return started ? <Sunrise /> : <Prologue onStart={() => setStarted(true)} />;
}
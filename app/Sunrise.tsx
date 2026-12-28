"use client";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import MoonWords from "./MoonWords";
import Girl, { getJourneyPosition } from "./Girl";
import Scenery from "./Scenery";
import Activities from "./Activities";
import Realism from "./Realism";

const STOPS = [0.18, 0.38, 0.58, 0.78, 0.91, 1];
const LINES = [
  "Little steps at home, surrounded by love.",
  "School days, new friends and endless questions.",
  "Growing up, one page and one dream at a time.",
  "One dream led to another, and courage came along.",
  "Twenty-one, and like the moon, shining your own way. Happy Birthday, Momna.",
];
const MDCAT = [
  "A new city, and a dream of becoming a doctor.",
  "Some days hurt, and that's okay.",
  "Then a new dream began: Chartered Accountancy.",
];
const SKY = ["#1b1f4b", "#3b2d6b", "#5a4a8a", "#3d4f86", "#f0a98a"].map((c) => new THREE.Color(c));

type Walk = { p: number; lit: number; hold: boolean; auto: boolean; busy?: boolean };

function World({ walk, onArrive, bar, cloudy }: {
  walk: RefObject<Walk>;
  onArrive: () => void;
  bar: RefObject<HTMLDivElement | null>;
  cloudy: boolean;
}) {
  const moon = useRef<THREE.Group>(null);
  const clouds = useRef<THREE.Group>(null);
  const stars = useRef<THREE.Points>(null);
  const lanterns = useRef<THREE.Group>(null);
  const arrived = useRef(-1);
  const sky = useMemo(() => new THREE.Color(), []);

  const starPos = useMemo(() => {
    const a = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) a.set([(Math.random() - 0.5) * 140, 3 + Math.random() * 40, -55 - Math.random() * 20], i * 3);
    return a;
  }, []);
  const moonMap = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fdf3d6";
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 180; i++) {
      g.fillStyle = `rgba(140,125,100,${Math.random() * 0.22})`;
      g.beginPath();
      g.arc(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 18, 0, Math.PI * 2);
      g.fill();
    }
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => moonMap.dispose(), [moonMap]);

  useFrame(({ camera, scene, clock }, delta) => {
    const w = walk.current;
    const t = clock.elapsedTime;
    const target = STOPS[Math.min(w.lit, 5)];
    if (w.lit < 6 && !w.busy && (w.hold || w.auto)) w.p = Math.min(w.p + Math.min(delta, 0.05) / 110, target);
    if (w.p === 0) arrived.current = -1;
    if (w.lit < 6 && w.p >= target && arrived.current !== w.lit) {
      arrived.current = w.lit;
      onArrive();
    }
    if (bar.current) bar.current.style.width = `${w.p * 100}%`;

    const at = getJourneyPosition(w.p);
    camera.position.set(at.x, Math.sin(t * 1.5) * 0.05, at.z);

    const k = w.p * (SKY.length - 1);
    const i = Math.min(Math.floor(k), SKY.length - 2);
    sky.lerpColors(SKY[i], SKY[i + 1], k - i);
    scene.background = sky;
    scene.fog?.color.copy(sky);

    stars.current!.position.z = at.z;
    moon.current!.position.set(5 * (1 - w.p), 13, at.z - 50);
    clouds.current!.visible = cloudy;
    clouds.current!.position.set(moon.current!.position.x + Math.sin(t * 0.3) * 2, 13, at.z - 45);
    lanterns.current!.visible = w.lit >= 6;
    lanterns.current!.position.z = at.z - 14;
    lanterns.current!.children.forEach((c, n) => (c.position.y = -2 + ((t * 0.6 + n * 0.7) % 9)));
  });

  return (
    <>
      <fog attach="fog" args={["#1b1f4b", 14, 60]} />
      <ambientLight intensity={0.9} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -2.02, -110]} receiveShadow>
        <planeGeometry args={[80, 320]} />
        <meshStandardMaterial color="#3f7a4a" roughness={1} />
      </mesh>
      <points ref={stars} frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[starPos, 3]} /></bufferGeometry>
        <pointsMaterial size={0.22} color="white" fog={false} />
      </points>
      <group ref={moon}>
        <mesh>
          <sphereGeometry args={[3.2, 48, 48]} />
          <meshBasicMaterial map={moonMap} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[4, 32, 32]} />
          <meshBasicMaterial color="#fff3c4" transparent opacity={0.14} depthWrite={false} fog={false} />
        </mesh>
      </group>
      <group ref={clouds}>
        {[-3, -1, 1, 3].map((x, n) => (
          <mesh key={x} position={[x, n % 2, 0]} scale={[1.4, 0.8, 0.5]}>
            <sphereGeometry args={[1.8, 16, 16]} />
            <meshBasicMaterial color="#59618a" transparent opacity={0.85} depthWrite={false} fog={false} />
          </mesh>
        ))}
      </group>
      <group ref={lanterns}>
        {Array.from({ length: 14 }, (_, n) => (
          <mesh key={n} position={[((n * 3.7) % 12) - 6, 0, -(n % 5)]}>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshBasicMaterial color="#ffb347" />
          </mesh>
        ))}
      </group>
      <Scenery />
    </>
  );
}

export default function Sunrise({ onDone }: { onDone?: () => void }) {
  const walk = useRef<Walk>({ p: 0, lit: 0, hold: false, auto: false });
  const bar = useRef<HTMLDivElement>(null);
  const ageLabel = useRef<HTMLParagraphElement>(null);
  const lastTouchY = useRef<number | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [lit, setLit] = useState(0);
  const [auto, setAuto] = useState(false);
  const [step, setStep] = useState(0);
  const mdcat = waiting && lit === 4;

  const hold = (v: boolean) => (walk.current.hold = v);
  function go() {
    walk.current.lit += 1;
    setLit(walk.current.lit);
    setWaiting(false);
  }
  function toggleAuto() {
    walk.current.auto = !auto;
    setAuto(!auto);
  }
  function replay() {
    Object.assign(walk.current, { p: 0, lit: 0, hold: false, auto: false });
    setLit(0);
    setAuto(false);
    setWaiting(false);
    setStep(0);
  }
  function moveWithScroll(amount: number) {
    if (waiting) return;
    const limit = STOPS[Math.min(walk.current.lit, 5)];
    walk.current.p = THREE.MathUtils.clamp(walk.current.p + amount, 0, limit);
  }
  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    moveWithScroll(event.deltaY * 0.0018);
  }
  function handleTouchMove(event: React.TouchEvent<HTMLDivElement>) {
    const y = event.touches[0]?.clientY;
    if (y == null) return;
    if (lastTouchY.current != null) {
      moveWithScroll((lastTouchY.current - y) * 0.002);
    }
    lastTouchY.current = y;
  }

  const button = "min-h-11 rounded-full border border-amber-200/70 bg-black/40 px-6 text-amber-100";
  const line = mdcat ? MDCAT[step] : lit ? LINES[lit >= 6 ? 4 : Math.min(lit - 1, 3)] : "Hold the screen. The moon will walk with you.";

  return (
    <div
      className="fixed inset-0 select-none touch-pan-y"
      onPointerDown={() => hold(true)}
      onPointerUp={() => hold(false)}
      onPointerCancel={() => hold(false)}
      onPointerLeave={() => hold(false)}
      onWheel={handleWheel}
      onTouchStart={(event) => { lastTouchY.current = event.touches[0]?.clientY ?? null; }}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => { lastTouchY.current = null; }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Canvas shadows dpr={[1, 1.5]} camera={{ fov: 70 }}>
        <World walk={walk} bar={bar} cloudy={mdcat && step === 1} onArrive={() => setWaiting(true)} />
        <Girl walk={walk} label={ageLabel} />
        <Activities walk={walk} />
        <Realism />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center gap-3 p-6 text-center">
        <div className="h-1 w-full rounded bg-white/15"><div ref={bar} className="h-1 rounded bg-amber-300" /></div>
        <p ref={ageLabel} className="text-sm tracking-widest text-amber-200">Age 1 · 2006</p>
        {mdcat && (
          <div className="absolute left-1/2 top-1/2 w-[min(88vw,28rem)] -translate-x-1/2 -translate-y-[58%]">
            {step === 0 && (
              <div className="rounded-[2rem] border border-white/20 bg-[#f7f1df]/95 px-6 py-5 text-[#2b2540] shadow-[0_28px_90px_rgba(0,0,0,.55)]">
                <p className="text-xs font-semibold tracking-[0.32em] text-[#7b668e]">AGE 19 · A DREAM</p>
                <div className="mx-auto mt-4 h-28 w-28 rounded-full bg-[#dcecf0] p-4 shadow-inner">
                  <div className="relative mx-auto h-full w-16 rounded-t-full bg-white">
                    <div className="absolute left-1/2 top-8 h-8 w-8 -translate-x-1/2 rounded-full bg-[#d5a88e]" />
                    <div className="absolute left-1/2 top-12 h-14 w-20 -translate-x-1/2 rounded-t-3xl bg-white" />
                    <div className="absolute left-[-0.35rem] top-14 h-12 w-12 rounded-full border-[5px] border-r-transparent border-b-transparent border-l-[#596b79]" />
                    <div className="absolute right-[-0.35rem] top-14 h-12 w-12 rounded-full border-[5px] border-l-transparent border-b-transparent border-r-[#596b79]" />
                  </div>
                </div>
                <p className="mt-4 font-serif text-3xl">To become a doctor</p>
              </div>
            )}
            {step === 1 && (
              <div className="relative overflow-hidden rounded-[2rem] border border-white/20 bg-[#2b2940]/95 px-6 py-7 text-[#fff4d7] shadow-[0_28px_90px_rgba(0,0,0,.65)]">
                <svg aria-hidden="true" viewBox="0 0 320 140" className="absolute inset-0 h-full w-full opacity-55">
                  <path d="M160 0 L143 38 L166 55 L127 86 L160 140" fill="none" stroke="#e8d8af" strokeWidth="3" />
                  <path d="M0 70 L78 54 L108 76 L0 140" fill="none" stroke="#c7b88e" strokeWidth="2" />
                  <path d="M320 18 L249 48 L275 77 L320 90" fill="none" stroke="#c7b88e" strokeWidth="2" />
                </svg>
                <p className="relative text-xs font-semibold tracking-[0.32em] text-[#d8b9c8]">WHEN THE DREAM BROKE</p>
                <p className="relative mt-5 font-serif text-3xl leading-tight">The path changed,<br />but courage remained.</p>
              </div>
            )}
            {step === 2 && (
              <div className="rounded-[2rem] border border-[#d9b86b]/50 bg-[#181824]/95 px-6 py-6 text-[#fff4d7] shadow-[0_28px_90px_rgba(0,0,0,.65)]">
                <p className="text-xs font-semibold tracking-[0.32em] text-[#d9b86b]">A NEW DREAM</p>
                <div className="mx-auto mt-4 grid h-24 w-24 place-items-center rounded-full border border-[#d9b86b]/60 bg-[#d9b86b]/10 font-serif text-4xl">CA</div>
                <p className="mt-4 font-serif text-3xl">A new direction</p>
                <p className="mt-2 text-sm text-[#fff4d7]/70">Chartered Accountancy</p>
              </div>
            )}
          </div>
        )}
        <MoonWords key={line} line={line} />
        <div className="pointer-events-auto z-30 mt-auto flex flex-wrap justify-center gap-3" onPointerDown={(e) => e.stopPropagation()}>
          {mdcat && step < 2 && <button className={button} onClick={() => setStep(step + 1)}>Next moment</button>}
          {mdcat && <button className={button} onClick={go}>Keep walking</button>}
          {waiting && lit !== 4 && lit < 6 && <button className={button} onClick={go}>Light the lantern ✦</button>}
          {!waiting && lit < 6 && <button className={button} onClick={toggleAuto}>{auto ? "Stop" : "Auto walk"}</button>}
          {lit >= 6 && <button className={button} onClick={replay}>Replay</button>}
          {lit >= 6 && onDone && <button className={button} onClick={onDone}>Continue</button>}
        </div>
      </div>
    </div>
  );
}
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getJourneyPosition } from "./Girl";

type V = [number, number, number];
const SECONDS = 11; // walk there, play, walk back
const WALK = 2.2;
const SIDE = [-1, 1, -1, 1, -1]; // which side of the road each activity is on
const EVENTS = [
  { age: 7, title: "Playing with cousins" },
  { age: 9, title: "Up and down on the seesaw" },
  { age: 17.4, title: "A tennis match after college" },
  { age: 13.5, title: "First position in school" },
  { age: 17, title: "Highest marks in college" },
];

function Part({ p, s, c }: { p: V; s: V; c: string }) {
  return (
    <mesh position={p} castShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
function Ball({ p, r, c }: { p: V; r: number; c: string }) {
  return (
    <mesh position={p} castShadow>
      <sphereGeometry args={[r, 20, 16]} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
function Limb({ p, r, l, c, rx = 0 }: { p: V; r: number; l: number; c: string; rx?: number }) {
  return (
    <mesh position={p} rotation-x={rx} castShadow>
      <capsuleGeometry args={[r, l, 6, 12]} />
      <meshStandardMaterial color={c} roughness={0.75} />
    </mesh>
  );
}
function Person({ c, boy = false, racket = false, sit = false }: { c: string; boy?: boolean; racket?: boolean; sit?: boolean }) {
  const skin = "#e9b896", hair = "#24150f";
  const leg = boy ? "#2f3e5c" : skin;
  return (
    <group>
      {[-0.11, 0.11].map((x) => (
        <group key={x}>
          {sit ? (
            <>
              <Limb p={[x, 0.13, 0.17]} r={0.075} l={0.28} c={leg} rx={Math.PI / 2} />
              <Limb p={[x, -0.09, 0.36]} r={0.062} l={0.3} c={leg} />
            </>
          ) : (
            <Limb p={[x, 0.34, 0]} r={0.07} l={0.46} c={leg} />
          )}
          <mesh position={[x, sit ? -0.3 : 0.05, sit ? 0.41 : 0.05]} scale={[1, 0.65, 1.6]} castShadow>
            <sphereGeometry args={[0.085, 16, 12]} />
            <meshStandardMaterial color="#3a2530" roughness={0.3} />
          </mesh>
        </group>
      ))}
      <group position={[0, sit ? -0.45 : 0, 0]}>
        {boy ? (
          <Limb p={[0, 0.93, 0]} r={0.18} l={0.3} c={c} />
        ) : (
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.34, 0.68, 28]} />
            <meshStandardMaterial color={c} roughness={0.6} />
          </mesh>
        )}
        {!boy && <Ball p={[0, 1.18, 0]} r={0.165} c={c} />}
        <Limb p={[0, 1.3, 0]} r={0.055} l={0.08} c={skin} />
        <group position={[0, 1.54, 0]}>
          <Ball p={[0, 0, 0]} r={0.21} c={skin} />
          <Ball p={[0, 0.065, -0.045]} r={0.215} c={hair} />
          {!boy && <Limb p={[0, -0.14, -0.13]} r={0.13} l={0.2} c={hair} />}
          {[-0.072, 0.072].map((x) => <Ball key={x} p={[x, 0, 0.198]} r={0.024} c="#1b1010" />)}
          <Ball p={[0, -0.04, 0.208]} r={0.018} c="#d99f80" />
          <mesh position={[0, -0.075, 0.19]} rotation-z={Math.PI * 1.2}>
            <torusGeometry args={[0.04, 0.007, 8, 16, Math.PI * 0.6]} />
            <meshStandardMaterial color="#a84a55" />
          </mesh>
        </group>
        {[-1, 1].map((d) => (
          <group key={d} position={[d * 0.2, 1.17, 0]} rotation-z={d * 0.55}>
            <Ball p={[0, 0, 0]} r={0.075} c={c} />
            <Limb p={[0, -0.22, 0]} r={0.048} l={0.34} c={skin} />
            <Ball p={[0, -0.46, 0]} r={0.055} c={skin} />
            {racket && d === 1 && (
              <>
                <Limb p={[0, -0.57, 0]} r={0.022} l={0.2} c="#1d1d22" />
                <mesh position={[0, -0.86, 0]} scale={[0.85, 1.15, 1]}>
                  <torusGeometry args={[0.16, 0.022, 10, 28]} />
                  <meshStandardMaterial color="#e63946" metalness={0.4} />
                </mesh>
                {[-0.07, 0, 0.07].map((v) => (
                  <group key={v}>
                    <Part p={[v, -0.86, 0]} s={[0.006, 0.32, 0.006]} c="#eeeeee" />
                    <Part p={[0, -0.86 + v * 1.4, 0]} s={[0.25, 0.006, 0.006]} c="#eeeeee" />
                  </group>
                ))}
              </>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}
function Title({ text }: { text: string }) {
  const map = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 128;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff6e3";
    g.fillRect(0, 0, 1024, 128);
    g.fillStyle = "#2b2140";
    g.font = "bold 60px Georgia";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 512, 64, 970);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={[0, 2.5, 0]}>
      <planeGeometry args={[3, 0.375]} />
      <meshBasicMaterial map={map} fog={false} />
    </mesh>
  );
}

export default function Activities({ walk }: { walk: RefObject<{ p: number; busy?: boolean }> }) {
  const scenes = useRef<(THREE.Group | null)[]>([]);
  const time = useRef(EVENTS.map(() => 0));
  const kids = useRef<(THREE.Group | null)[]>([]);
  const toy = useRef<THREE.Group>(null);
  const plank = useRef<THREE.Group>(null);
  const players = useRef<(THREE.Group | null)[]>([]);
  const tennisBall = useRef<THREE.Group>(null);
  const her = useRef<(THREE.Group | null)[]>([]);
  const walker = useRef<THREE.Group>(null);

  useFrame(({ clock, camera }, delta) => {
    const t = clock.elapsedTime;
    let busy = false;
    let yaw = 0;
    walker.current!.visible = false;
    EVENTS.forEach(({ age }, i) => {
      const at = (age - 1) / 20;
      const p = walk.current.p;
      if (p < at - 0.001) time.current[i] = 0; // reset on replay
      const playing = p >= at && p < at + 0.005 && time.current[i] < SECONDS;
      if (playing) {
        walk.current.p = at; // hold the journey while she plays
        time.current[i] += Math.min(delta, 0.05);
        busy = true;
        const s = time.current[i];
        const trip = Math.min(1, s / WALK, (SECONDS - s) / WALK); // 0 on the road, 1 at the activity
        const road = getJourneyPosition(at);
        const w = walker.current!;
        yaw = -SIDE[i] * 0.38 * trip; // the camera turns to watch her
        w.visible = trip < 1;
        w.position.set(road.x + SIDE[i] * 2.4 * trip, -1.9 + Math.abs(Math.sin(t * 9)) * 0.08, road.z - 4.5 - 2.5 * trip);
        w.rotation.y = SIDE[i] * (s < WALK ? 2.3 : -0.8); // face the way she walks
        w.scale.setScalar(0.6 + Math.min(age, 18) / 45);
        const girl = her.current[i];
        if (girl) girl.visible = trip >= 1;
      }
      const g = scenes.current[i];
      if (g) g.visible = playing;
    });
    walk.current.busy = busy;
    camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, yaw, 4, delta);

    kids.current.forEach((k, n) => k && (k.position.y = Math.abs(Math.sin(t * 4 + n * 1.3)) * 0.3));
    toy.current!.position.set(Math.sin(t * 2) * 0.8, 0.5 + Math.abs(Math.sin(t * 4)) * 0.9, 0.5);
    plank.current!.rotation.z = Math.sin(t * 2.2) * 0.28;
    const swing = Math.sin(t * 2.4); // ball goes from one player to the other
    tennisBall.current!.position.set(swing * 1.15, 1 + (1 - swing * swing) * 1.1, 0.2);
    players.current.forEach((pl, n) => {
      if (pl) pl.rotation.z = Math.max(0, n ? swing : -swing) * (n ? -0.25 : 0.25);
    });
  });

  const scene = (i: number) => {
    const at = getJourneyPosition((EVENTS[i].age - 1) / 20);
    return {
      ref: (el: THREE.Group | null) => { scenes.current[i] = el; },
      position: [at.x + SIDE[i] * 2.7, -1.9, at.z - 7] as V,
      "rotation-y": -SIDE[i] * 0.38,
      visible: false,
    };
  };

  return (
    <>
      <group ref={walker} visible={false}><Person c="#f27d9d" /></group>
      <group {...scene(0)}>
        <Title text={EVENTS[0].title} />
        {["#f27d9d", "#6fb7e8", "#ffd166"].map((c, n) => (
          <group key={c} position={[(n - 1) * 1, 0, n === 1 ? -0.5 : 0]} scale={0.75}>
            <group ref={(el) => { kids.current[n] = el; if (n === 0) her.current[0] = el; }}><Person c={c} boy={n === 1} /></group>
          </group>
        ))}
        {Array.from({ length: 30 }, (_, n) => (
          <Part key={n} p={[-1.25 + (n % 6) * 0.5, 0.02, -0.9 + Math.floor(n / 6) * 0.45]} s={[0.5, 0.02, 0.45]} c={(n + Math.floor(n / 6)) % 2 ? "#d1495b" : "#f6efe2"} />
        ))}
        <group ref={toy}><Ball p={[0, 0, 0]} r={0.2} c="#ef5d60" /></group>
      </group>

      <group {...scene(1)}>
        <Title text={EVENTS[1].title} />
        <mesh position={[0, 0.3, 0]}>
          <coneGeometry args={[0.4, 0.6, 4]} />
          <meshStandardMaterial color="#4a3b78" />
        </mesh>
        <group ref={plank} position={[0, 0.65, 0]}>
          <Part p={[0, 0, 0]} s={[2.9, 0.12, 0.4]} c="#c0563f" />
          {[-0.85, 0.85].map((x) => (
            <group key={x}>
              <Part p={[x, 0.22, 0]} s={[0.05, 0.36, 0.05]} c="#d9dde3" />
              <Part p={[x, 0.4, 0]} s={[0.05, 0.05, 0.42]} c="#d9dde3" />
            </group>
          ))}
          {["#f7a8bd", "#4fa98a"].map((c, n) => (
            <group key={c} ref={(el) => { if (n === 0) her.current[1] = el; }} position={[n ? 1.15 : -1.15, 0.08, 0]} scale={0.7}>
              <Person c={c} boy={n === 1} sit />
            </group>
          ))}
        </group>
      </group>

      <group {...scene(2)}>
        <Title text={EVENTS[2].title} />
        <Part p={[0, 0.02, 0]} s={[4, 0.04, 2.6]} c="#2a7f62" />
        {[-1.25, 0, 1.25].map((z) => <Part key={`w${z}`} p={[0, 0.045, z]} s={[3.9, 0.01, 0.04]} c="#ffffff" />)}
        {[-1.95, -1, 1, 1.95].map((x) => <Part key={`l${x}`} p={[x, 0.045, 0]} s={[0.04, 0.01, 2.5]} c="#ffffff" />)}
        {[0.14, 0.26, 0.38, 0.5].map((y) => <Part key={y} p={[0, y, 0]} s={[0.012, 0.012, 2.5]} c="#dddddd" />)}
        {Array.from({ length: 21 }, (_, n) => <Part key={n} p={[0, 0.35, -1.25 + n * 0.125]} s={[0.01, 0.48, 0.01]} c="#dddddd" />)}
        <Part p={[0, 0.62, 0]} s={[0.04, 0.06, 2.5]} c="#ffffff" />
        {[-1.3, 1.3].map((z) => <Part key={z} p={[0, 0.36, z]} s={[0.08, 0.72, 0.08]} c="#2b2b33" />)}
        {["#ffffff", "#31528f"].map((c, n) => (
          <group key={c} position={[n ? 1.45 : -1.45, 0, 0]} rotation-y={n ? -0.6 : 0.6}>
            <group ref={(el) => { players.current[n] = el; if (n === 0) her.current[2] = el; }}><Person c={c} boy={n === 1} racket /></group>
          </group>
        ))}
        <group ref={tennisBall}><Ball p={[0, 0, 0]} r={0.09} c="#d8f34e" /></group>
      </group>

      {[3, 4].map((i) => (
        <group key={i} {...scene(i)}>
          <Title text={EVENTS[i].title} />
          {/* winner's podium with a big "1" made of blocks */}
          <Part p={[0, 0.25, 0]} s={[1.2, 0.5, 0.8]} c={i === 3 ? "#c0563f" : "#31528f"} />
          <Part p={[0, 0.25, 0.42]} s={[0.07, 0.3, 0.02]} c="#ffd166" />
          <group position={[0, 0.5, 0]}>
            <group ref={(el) => { kids.current[i] = el; her.current[i] = el; }}>
              <Person c={i === 3 ? "#4fa98a" : "#8e7dbe"} />
              {/* trophy */}
              <mesh position={[0.5, 1.05, 0.15]}>
                <cylinderGeometry args={[0.18, 0.08, 0.28, 20]} />
                <meshStandardMaterial color="#ffd166" metalness={0.5} roughness={0.3} />
              </mesh>
              <Part p={[0.5, 0.85, 0.15]} s={[0.06, 0.14, 0.06]} c="#d4a63a" />
              <Part p={[0.5, 0.76, 0.15]} s={[0.24, 0.07, 0.18]} c="#6b4630" />
            </group>
          </group>
          {Array.from({ length: 24 }, (_, n) => (
            <Ball key={n} p={[((n * 0.73) % 2.6) - 1.3, 0.6 + ((n * 0.47) % 1.7), -0.4]} r={0.04} c={["#f27d9d", "#ffd166", "#6fb7e8"][n % 3]} />
          ))}
        </group>
      ))}
    </>
  );
}
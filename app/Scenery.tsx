import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getJourneyPosition } from "./Girl";

type V = [number, number, number];
const PI = Math.PI;

// place something beside the path where she is at a given age
function At({ age, side, x = 2.4, children }: { age: number; side: 1 | -1; x?: number; children: ReactNode }) {
  const at = getJourneyPosition((age - 1) / 20);
  return <group position={[at.x + side * x, -2, at.z - 5.5]} rotation-y={-side * 0.35}>{children}</group>;
}
function Box({ p, s, c, glow = 0 }: { p: V; s: V; c: string; glow?: number }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow} roughness={0.8} />
    </mesh>
  );
}
function Ball({ p, r, c }: { p: V; r: number; c: string }) {
  return (
    <mesh position={p} castShadow>
      <sphereGeometry args={[r, 20, 16]} />
      <meshStandardMaterial color={c} roughness={0.6} />
    </mesh>
  );
}
function Building({ w, h, wall, roof }: { w: number; h: number; wall: string; roof: string }) {
  const cols = Math.floor(w / 0.8);
  return (
    <group>
      <Box p={[0, h / 2, 0]} s={[w, h, 1.6]} c={wall} />
      <Box p={[0, h + 0.1, 0]} s={[w + 0.3, 0.2, 1.9]} c={roof} />
      <mesh position={[0, h + 0.65, 0]} rotation-y={PI / 4} scale={[1, 1, 0.5]} castShadow>
        <coneGeometry args={[w * 0.72, 0.9, 4]} />
        <meshStandardMaterial color={roof} />
      </mesh>
      <Box p={[0, 0.45, 0.82]} s={[0.55, 0.9, 0.05]} c="#5a3825" />
      {Array.from({ length: cols }, (_, i) =>
        [1.3, 2.1].filter((y) => y < h - 0.2).map((y) => (
          <Box key={`${i}-${y}`} p={[(i - (cols - 1) / 2) * 0.7, y, 0.82]} s={[0.38, 0.45, 0.04]} c="#ffd58a" glow={0.8} />
        )),
      )}
    </group>
  );
}
function Flowers() {
  const petals = useRef<THREE.InstancedMesh>(null);
  const hearts = useRef<THREE.InstancedMesh>(null);
  const stems = useRef<THREE.InstancedMesh>(null);
  const grass = useRef<THREE.InstancedMesh>(null);
  const N = 240;
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    o.rotation.order = "YXZ";
    const colors = ["#f27d9d", "#ffd166", "#fff4ea", "#b794f4", "#ff8fab"];
    const put = (m: THREE.InstancedMesh, i: number, p: V, s: V, ry = 0, rx = 0) => {
      o.position.set(...p);
      o.scale.set(...s);
      o.rotation.set(rx, ry, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    };
    const spot = (i: number, near: number): [number, number] => {
      const z = 3 - ((i * 7.31) % 215);
      const at = getJourneyPosition(-z / 200);
      const door = [-54.5, -159.5, -198.5].some((b) => Math.abs(z - b) < 2.2);
      return [at.x + (i % 2 ? 1 : -1) * (near + ((i * 0.618) % 2.6) + (door ? 9 : 0)), z];
    };
    for (let i = 0; i < N; i++) {
      const [x, z] = spot(i, 0.9);
      const y = -1.7 + (i % 4) * 0.07;
      put(stems.current!, i, [x, (y - 2) / 2, z], [1, y + 2, 1]);
      put(hearts.current!, i, [x, y + 0.02, z], [1, 0.7, 1]);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * PI * 2;
        put(petals.current!, i * 6 + k, [x + Math.sin(a) * 0.09, y, z + Math.cos(a) * 0.09], [0.55, 0.18, 1], a, -0.35);
        petals.current!.setColorAt(i * 6 + k, new THREE.Color(colors[i % colors.length]));
      }
    }
    for (let i = 0; i < 1400; i++) {
      const [x, z] = spot(i * 3, 0.75);
      put(grass.current!, i, [x + ((i % 7) - 3) * 0.12, -1.88, z], [1, 0.6 + (i % 5) * 0.2, 1], i);
    }
    [petals, hearts, stems, grass].forEach((r) => (r.current!.instanceMatrix.needsUpdate = true));
    if (petals.current!.instanceColor) petals.current!.instanceColor.needsUpdate = true;
  }, []);
  return (
    <>
      <instancedMesh ref={petals} args={[undefined, undefined, N * 6]} frustumCulled={false}>
        <sphereGeometry args={[0.1, 8, 6]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={hearts} args={[undefined, undefined, N]} frustumCulled={false}>
        <sphereGeometry args={[0.055, 8, 6]} />
        <meshStandardMaterial color="#f4b400" />
      </instancedMesh>
      <instancedMesh ref={stems} args={[undefined, undefined, N]} frustumCulled={false}>
        <cylinderGeometry args={[0.015, 0.02, 1, 5]} />
        <meshStandardMaterial color="#3f7d46" />
      </instancedMesh>
      <instancedMesh ref={grass} args={[undefined, undefined, 1400]} frustumCulled={false}>
        <coneGeometry args={[0.035, 0.28, 4]} />
        <meshStandardMaterial color="#4f8f52" />
      </instancedMesh>
    </>
  );
}
function Path() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < 1100; i++) {
      const z = 3 - Math.floor(i / 4) * 0.8;
      const at = getJourneyPosition(-z / 200);
      o.position.set(at.x + ((i % 4) - 1.5) * 0.34, -1.97, z + (i % 2) * 0.3);
      o.rotation.y = i * 2.4;
      o.scale.set(1 + (i % 3) * 0.12, 1, 1.2);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
      ref.current!.setColorAt(i, new THREE.Color(["#cbb89d", "#b8a58c", "#d8c8ae"][i % 3]));
    }
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 1100]} frustumCulled={false} receiveShadow>
      <cylinderGeometry args={[0.18, 0.2, 0.08, 7]} />
      <meshStandardMaterial roughness={0.95} />
    </instancedMesh>
  );
}

function signMap(text: string) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 192;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff6e3"; g.fillRect(0, 0, 1024, 192);
  g.fillStyle = "#2b2140"; g.font = "bold 62px Georgia";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 512, 96, 960);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function Sign({ text, p, w }: { text: string; p: V; w: number }) {
  const map = useMemo(() => signMap(text), [text]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={p}>
      <planeGeometry args={[w, w * 0.1875]} />
      <meshBasicMaterial map={map} fog={false} />
    </mesh>
  );
}
function brickMap(base: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#d9d0c3"; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++)
    for (let col = -1; col < 8; col++) {
      const x = col * 36 + (row % 2) * 18, y = row * 16;
      g.fillStyle = base; g.fillRect(x, y, 33, 13);
      g.fillStyle = `rgba(0,0,0,${((row * 7 + col * 5 + 40) % 6) * 0.035})`; g.fillRect(x, y, 33, 13);
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.5, 2.5);
  return t;
}
function Window({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 1.52]}>
      <Box p={[0, 0, 0]} s={[0.62, 0.86, 0.06]} c="#f4efe4" />
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[0.5, 0.74]} />
        <meshStandardMaterial color="#8fb8d8" emissive="#ffc870" emissiveIntensity={0.45} metalness={0.4} roughness={0.15} />
      </mesh>
      <Box p={[0, 0, 0.06]} s={[0.035, 0.74, 0.02]} c="#f4efe4" />
      <Box p={[0, 0, 0.06]} s={[0.5, 0.035, 0.02]} c="#f4efe4" />
      <Box p={[0, -0.47, 0.07]} s={[0.72, 0.08, 0.16]} c="#cfc6b4" />
    </group>
  );
}
// a building that stands across the path, so she walks in one side and out the other
function WalkThrough({ age, name, wall, roof }: { age: number; name: string; wall: string; roof: string }) {
  const at = getJourneyPosition((age - 1) / 20);
  const bricks = useMemo(() => brickMap(wall), [wall]);
  useEffect(() => () => bricks.dispose(), [bricks]);
  return (
    <group position={[at.x, -2, at.z - 4.5]}>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 2.7, 1.7, 0]} castShadow receiveShadow>
            <boxGeometry args={[2, 3.4, 3]} />
            <meshStandardMaterial map={bricks} roughness={0.9} />
          </mesh>
          {[1, 2.5].map((y) => [2.25, 3.15].map((x) => <Window key={`${x}-${y}`} x={side * x} y={y} />))}
          <mesh position={[side * 1.65, 1.6, 1.7]} castShadow>
            <cylinderGeometry args={[0.13, 0.15, 3.1, 20]} />
            <meshStandardMaterial color="#f6f1e7" roughness={0.5} />
          </mesh>
          {[0.08, 3.2].map((y) => <Box key={y} p={[side * 1.65, y, 1.7]} s={[0.4, 0.16, 0.4]} c="#d8cfbd" />)}
          <Box p={[side * 2.7, 0.12, 1.65]} s={[2.1, 0.24, 0.4]} c="#a9a196" />
          {[2.1, 2.7, 3.3].map((x) => <Ball key={x} p={[side * x, 0.42, 1.95]} r={0.24} c="#3f7d46" />)}
        </group>
      ))}
      <Box p={[0, 3.75, 0]} s={[7.4, 0.75, 3]} c="#efe7d8" />
      <Box p={[0, 3.35, 1.5]} s={[7.5, 0.1, 0.2]} c="#cfc6b4" />
      <Sign text={name} p={[0, 3.75, 1.53]} w={3.7} />
      <Box p={[0, 4.2, 0]} s={[7.8, 0.18, 3.4]} c={roof} />
      <mesh position={[0, 4.75, 1]} rotation-y={Math.PI / 4} scale={[1, 1, 0.35]} castShadow>
        <coneGeometry args={[1.9, 0.95, 4]} />
        <meshStandardMaterial color={roof} />
      </mesh>
      <mesh position={[0, 4.65, 1.6]}>
        <circleGeometry args={[0.28, 32]} />
        <meshBasicMaterial color="#fff8e8" />
      </mesh>
      <Box p={[0, 4.73, 1.62]} s={[0.03, 0.18, 0.01]} c="#222222" />
      <Box p={[0.07, 4.65, 1.62]} s={[0.14, 0.03, 0.01]} c="#222222" />
      <Box p={[-2.8, 5.1, 0]} s={[0.06, 1.7, 0.06]} c="#c9c9c9" />
      <Box p={[-2.4, 5.7, 0]} s={[0.75, 0.45, 0.03]} c="#0f6b3f" />
      <pointLight position={[0, 2.8, 0]} color="#ffdca0" intensity={6} distance={6} />
    </group>
  );
}
function City() {
  return (
    <>
      {Array.from({ length: 22 }, (_, i) => {
        const z = -180 - Math.floor(i / 2) * 6;
        const side = i % 2 ? 1 : -1;
        const h = 4 + ((i * 7) % 6);
        const x = side * (8 + (i % 3));
        return (
          <group key={i} position={[x, -2, z]}>
            <Box p={[0, h / 2, 0]} s={[2.4, h, 2.4]} c={i % 3 ? "#33415c" : "#4a3f6b"} />
            {Array.from({ length: h - 1 }, (_, f) => (
              <Box key={f} p={[0, f + 1, 1.22]} s={[1.8, 0.3, 0.02]} c="#ffd58a" glow={0.9} />
            ))}
          </group>
        );
      })}
    </>
  );
}

export default function Scenery() {
  const sun = useRef<THREE.DirectionalLight>(null);
  const swing = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Group>(null);
  const kite = useRef<THREE.Group>(null);
  const balloons = useRef<THREE.Group>(null);
  const bus = useRef<THREE.Group>(null);

  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime;
    const z = camera.position.z;
    sun.current!.position.set(4, 8, z + 2);
    sun.current!.target.position.set(0, -2, z - 8);
    sun.current!.target.updateMatrixWorld();
    bus.current!.position.z = -THREE.MathUtils.clamp(-z - 165, 0, 12); // drives ahead
    swing.current!.rotation.x = Math.sin(t * 1.8) * 0.5;
    ball.current!.position.y = Math.abs(Math.sin(t * 3)) * 0.8;
    kite.current!.position.set(Math.sin(t) * 0.4, 3 + Math.sin(t * 1.7) * 0.25, 0);
    balloons.current!.position.y = Math.sin(t * 1.2) * 0.15;
  });

  return (
    <>
      <directionalLight ref={sun} intensity={1.6} color="#ffe2bd" castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
      <hemisphereLight args={["#bcd4ff", "#2f4a32", 0.5]} />
      <Path />
      <Flowers />

      {/* 1: home */}
      <At age={1.6} side={-1} x={3.4}><Building w={2.4} h={2} wall="#f3d9c4" roof="#a8485a" /></At>
      {/* 2: toy blocks */}
      <At age={2.4} side={1} x={1.7}>
        <Box p={[0, 0.2, 0]} s={[0.4, 0.4, 0.4]} c="#f27d9d" />
        <Box p={[0.45, 0.2, 0]} s={[0.4, 0.4, 0.4]} c="#6fb7e8" />
        <Box p={[0.22, 0.6, 0]} s={[0.4, 0.4, 0.4]} c="#ffd166" />
      </At>
      {/* 3: ball */}
      <At age={3.4} side={-1} x={1.6}><group ref={ball}><Ball p={[0, 0.3, 0]} r={0.3} c="#ef5d60" /></group></At>
      {/* 4: swing */}
      <At age={4.3} side={1}>
        {[-0.8, 0.8].map((x) => <Box key={x} p={[x, 1.2, 0]} s={[0.1, 2.4, 0.1]} c="#8a5a3b" />)}
        <Box p={[0, 2.4, 0]} s={[1.8, 0.1, 0.1]} c="#8a5a3b" />
        <group ref={swing} position={[0, 2.4, 0]}>
          {[-0.3, 0.3].map((x) => <Box key={x} p={[x, -0.85, 0]} s={[0.03, 1.7, 0.03]} c="#ddd0b8" />)}
          <Box p={[0, -1.7, 0]} s={[0.75, 0.09, 0.3]} c="#c0563f" />
        </group>
      </At>
      <WalkThrough age={6} name="THE EDUCATORS" wall="#e9c46a" roof="#7a3e2e" />
      {/* 8: drawing easel */}
      <At age={8.5} side={1} x={1.9}>
        <Box p={[0, 1.2, 0]} s={[1, 0.8, 0.05]} c="#fffaf0" />
        <Ball p={[-0.15, 1.3, 0.06]} r={0.14} c="#ffd166" />
        <Box p={[0.12, 1, 0.05]} s={[0.5, 0.15, 0.02]} c="#4fa98a" />
        {[-0.35, 0.35].map((x) => <Box key={x} p={[x, 0.4, 0]} s={[0.07, 0.9, 0.07]} c="#8a5a3b" />)}
      </At>
      {/* 11: kite */}
      <At age={11} side={1} x={1.8}>
        <group ref={kite}>
          <mesh rotation-z={PI / 4}><planeGeometry args={[0.8, 0.8]} /><meshStandardMaterial color="#ff7b54" side={THREE.DoubleSide} /></mesh>
          <Box p={[0, -1.2, 0]} s={[0.015, 1.4, 0.015]} c="#ffffff" />
        </group>
      </At>
      {/* 13: reading bench */}
      <At age={13} side={-1} x={2}>
        <Box p={[0, 0.5, 0]} s={[1.6, 0.1, 0.5]} c="#9c6b43" />
        <Box p={[0, 0.95, -0.25]} s={[1.6, 0.5, 0.08]} c="#9c6b43" />
        {[-0.65, 0.65].map((x) => <Box key={x} p={[x, 0.25, 0]} s={[0.1, 0.5, 0.4]} c="#333844" />)}
        <Box p={[0.2, 0.62, 0]} s={[0.35, 0.12, 0.25]} c="#d1495b" />
      </At>
      <WalkThrough age={16.5} name="PUNJAB COLLEGE" wall="#c8b6e2" roof="#4a3b78" />
      <WalkThrough age={20.4} name="RISE SCHOOL OF ACCOUNTANCY" wall="#d9e2ec" roof="#243b63" />
      {/* 18: leaving home for a new city */}
      <At age={17.9} side={-1} x={3.2}><Building w={2.4} h={2} wall="#f3d9c4" roof="#a8485a" /></At>
      <At age={18.2} side={1} x={2.3}>
        <Sign text="Leaving home for a new city" p={[0, 2.5, 0]} w={2.8} />
        <group ref={bus}>
          <Box p={[0, 0.85, 0]} s={[1.3, 1.1, 2.6]} c="#2a9d8f" />
          <Box p={[-0.67, 1.05, 0]} s={[0.03, 0.4, 2.1]} c="#ffe8ad" glow={0.7} />
          {[-0.8, 0.8].map((z) => <Ball key={z} p={[-0.55, 0.3, z]} r={0.3} c="#1d1d27" />)}
        </group>
      </At>
      <City />
      {/* 21: cake and balloons */}
      <At age={21} side={1} x={1.6}>
        <Box p={[0, 0.4, 0]} s={[1.1, 0.8, 0.7]} c="#f8ede3" />
        <Box p={[0, 0.95, 0]} s={[0.7, 0.3, 0.45]} c="#f4a6c1" />
        <Box p={[0, 1.2, 0]} s={[0.45, 0.2, 0.3]} c="#fff4ea" />
        <Box p={[0, 1.42, 0]} s={[0.05, 0.22, 0.05]} c="#ffd166" glow={1} />
        <group ref={balloons}>
          {["#f27d9d", "#ffd166", "#b794f4"].map((c, i) => (
            <group key={c}>
              <Ball p={[-0.5 + i * 0.5, 2.3 + (i % 2) * 0.35, -0.3]} r={0.28} c={c} />
              <Box p={[-0.5 + i * 0.5, 1.6, -0.3]} s={[0.012, 1.2, 0.012]} c="#ffffff" />
            </group>
          ))}
        </group>
      </At>

      {/* trees */}
      {Array.from({ length: 36 }, (_, i) => {
        const z = -i * 6.2;
        const x = getJourneyPosition(-z / 200).x + (i % 2 ? 1 : -1) * (6.5 + (i % 3));
        return (
          <group key={i} position={[x, -2, z]}>
            <mesh position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.14, 0.22, 1.6, 8]} /><meshStandardMaterial color="#6b4630" /></mesh>
            <Ball p={[0, 2, 0]} r={0.9} c={i % 4 ? "#3f7d52" : "#e89ab5"} />
            <Ball p={[0.5, 1.7, 0.2]} r={0.6} c={i % 4 ? "#569a63" : "#f4b6ca"} />
            <Ball p={[-0.45, 1.8, -0.1]} r={0.65} c={i % 4 ? "#356b47" : "#d9809f"} />
          </group>
        );
      })}
    </>
  );
}
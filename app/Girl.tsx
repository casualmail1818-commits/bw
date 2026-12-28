import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const HEADSCARF: boolean = false;
const JOURNEY_LENGTH = 200;
const JOURNEY_SWAY = 0.6;
const SKIN = "#efc3a4";

export function getJourneyPosition(progress: number) {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  return { x: Math.sin(p * 14) * JOURNEY_SWAY, z: -p * JOURNEY_LENGTH };
}

const AGE_PALETTE: [number, string, string][] = [
  [1, "#f7a8bd", "#b69ad8"],
  [5, "#f2c95c", "#78bddd"],
  [10, "#63bea9", "#45c9d2"],
  [15, "#8e6b9f", "#ee8b83"],
  [19, "#6f8091", "#aab7c2"],
  [20, "#d98a87", "#d9b76b"],
  [21, "#d98a87", "#d9b76b"],
];

export function getAgePalette(age: number) {
  const a = THREE.MathUtils.clamp(age, 1, 21);
  const i = Math.max(1, AGE_PALETTE.findIndex(([from]) => a <= from));
  const [fromAge, p1, s1] = AGE_PALETTE[i - 1];
  const [toAge, p2, s2] = AGE_PALETTE[i];
  const mix = THREE.MathUtils.smoothstep(a, fromAge, toAge);
  return {
    primary: new THREE.Color(p1).lerp(new THREE.Color(p2), mix),
    secondary: new THREE.Color(s1).lerp(new THREE.Color(s2), mix),
  };
}

// outline of the dress from hem to neck, spun into a smooth 3D shape
const DRESS = (
  [[0, 0.56], [0.5, 0.56], [0.44, 0.68], [0.3, 0.95], [0.18, 1.18],
   [0.21, 1.36], [0.23, 1.48], [0.16, 1.57], [0.07, 1.62]] as const
).map(([x, y]) => new THREE.Vector2(x, y));

function signTexture(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 180;
  const c = canvas.getContext("2d");
  if (!c) return null;
  c.fillStyle = "#f3ead6";
  c.fillRect(0, 0, 768, 180);
  c.strokeStyle = "#b09158";
  c.lineWidth = 8;
  c.strokeRect(6, 6, 756, 168);
  c.fillStyle = "#342b29";
  c.font = "700 46px Georgia";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, 384, 90, 700); // max width stops long names being cut off
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function Girl({
  walk,
  label,
}: {
  walk: RefObject<{ p: number }>;
  label: RefObject<HTMLParagraphElement | null>;
}) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const hair = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const schoolBag = useRef<THREE.Mesh>(null);
  const collegeBag = useRef<THREE.Mesh>(null);
  const book = useRef<THREE.Mesh>(null);
  const crown = useRef<THREE.Group>(null);
  const signs = useRef<(THREE.Group | null)[]>([]);
  const last = useRef(0);

  const dressMat = useMemo(
    () => new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide }),
    [],
  );
  const hairMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: HEADSCARF ? "#c98aa6" : "#2b1b17", roughness: 0.45 }),
    [],
  );
  const textures = useMemo(
    () => ["THE EDUCATORS", "PUNJAB COLLEGE", "RISE SCHOOL OF ACCOUNTANCY"].map(signTexture),
    [],
  );

  useEffect(
    () => () => {
      dressMat.dispose();
      hairMat.dispose();
      textures.forEach((t) => t?.dispose());
    },
    [dressMat, hairMat, textures],
  );

  useFrame(({ camera, clock }, delta) => {
    const g = root.current;
    if (!g) return;
    const p = walk.current.p;
    const moving = p > last.current;
    last.current = p;

    const age = 1 + p * 20;
    const grow = THREE.MathUtils.smoothstep(age, 1, 18);
    const t = clock.elapsedTime;
    const { x, z } = getJourneyPosition(p);

    g.position.set(x, -2 + (moving ? Math.abs(Math.sin(t * 8)) * 0.04 : 0), z - 4.5);
    g.scale.setScalar(0.45 + grow * 0.55);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, moving ? Math.PI : 0, 6, delta);
    g.rotation.z = moving ? Math.sin(t * 7) * 0.1 * (1 - grow) : 0;
    g.visible = !(walk.current as { busy?: boolean }).busy;

    head.current!.scale.setScalar(1.55 - grow * 0.55);
    head.current!.rotation.z = moving ? 0 : Math.sin(t * 0.8) * 0.05;
    eyes.current!.scale.y = t % 4 < 0.12 ? 0.1 : 1; // blink
    hair.current!.scale.y = 0.45 + grow * 0.55; // hair grows longer

    const swing = moving ? Math.sin(t * 8) * 0.45 : 0;
    legL.current!.rotation.x = swing;
    legR.current!.rotation.x = -swing;
    armL.current!.rotation.x = -swing * 0.8;
    armR.current!.rotation.x = swing * 0.8;
    armL.current!.rotation.z = -0.3;
    armR.current!.rotation.z = 0.3;
    head.current!.rotation.x = 0;
    if (!moving) {
      const wave = Math.sin(t * 5);
      if (age < 3.5) { // clapping
        armL.current!.rotation.x = armR.current!.rotation.x = -1.3;
        armL.current!.rotation.z = 0.1 + wave * 0.25;
        armR.current!.rotation.z = -0.1 - wave * 0.25;
      } else if (age < 7) { // jumping
        g.position.y += Math.abs(wave) * 0.25;
        armL.current!.rotation.z = -2.4;
        armR.current!.rotation.z = 2.4;
      } else if (age < 10) { // drawing
        armR.current!.rotation.x = -1.5 + wave * 0.2;
      } else if (age < 12.5) { // kite
        armR.current!.rotation.z = 2.5 + wave * 0.1;
      } else if (age < 15 || (age >= 19 && age < 20.5)) { // reading
        armL.current!.rotation.x = armR.current!.rotation.x = -1;
        head.current!.rotation.x = 0.25;
      } else if (age < 19) { // waving goodbye
        armR.current!.rotation.z = 2.5 + wave * 0.35;
      } else { // celebrating
        armL.current!.rotation.z = -2.5 - wave * 0.2;
        armR.current!.rotation.z = 2.5 + wave * 0.2;
      }
    }

    schoolBag.current!.visible = age >= 5 && age < 15;
    collegeBag.current!.visible = age >= 15 && age < 19;
    book.current!.visible = age >= 19;
    crown.current!.visible = age >= 20.5;
    dressMat.color.copy(getAgePalette(age).primary);

    const stage = age >= 20 ? 2 : age >= 19 ? -1 : age >= 15 ? 1 : age >= 5 ? 0 : -1;
    signs.current.forEach((sign, n) => {
      if (!sign) return;
      sign.visible = false;
      sign.position.set(x, 1.5, camera.position.z - 9);
    });

    const years = Math.min(21, Math.floor(age + 0.001));
    const text = `Age ${years} · ${2005 + years}`;
    if (label.current && label.current.textContent !== text) label.current.textContent = text;
  });

  return (
    <>
      <group ref={root}>
        <pointLight position={[0.6, 2.2, 1.6]} intensity={2.5} distance={5} color="#ffe6cc" />

        {[legL, legR].map((leg, n) => (
          <group key={n} ref={leg} position={[n ? 0.13 : -0.13, 0.8, 0]}>
            <mesh position={[0, -0.38, 0]}>
              <capsuleGeometry args={[0.07, 0.62, 6, 12]} />
              <meshStandardMaterial color={SKIN} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.75, 0.05]} scale={[1, 0.65, 1.5]}>
              <sphereGeometry args={[0.09, 16, 12]} />
              <meshStandardMaterial color="#6b2f45" roughness={0.3} />
            </mesh>
          </group>
        ))}

        <mesh material={dressMat}>
          <latheGeometry args={[DRESS, 40]} />
        </mesh>
        <mesh position={[0, 1.18, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.185, 0.025, 8, 32]} />
          <meshStandardMaterial color="#f6d38b" metalness={0.5} roughness={0.3} />
        </mesh>

        {[armL, armR].map((arm, n) => {
          const side = n ? 1 : -1;
          return (
            <group key={n} ref={arm} position={[side * 0.23, 1.47, 0]} rotation-z={side * 0.3}>
              <mesh material={dressMat}>
                <sphereGeometry args={[0.1, 16, 16]} />
              </mesh>
              <mesh position={[0, -0.28, 0]}>
                <capsuleGeometry args={[0.045, 0.44, 6, 12]} />
                <meshStandardMaterial color={SKIN} roughness={0.7} />
              </mesh>
              <mesh position={[0, -0.56, 0]}>
                <sphereGeometry args={[0.058, 12, 12]} />
                <meshStandardMaterial color={SKIN} roughness={0.7} />
              </mesh>
            </group>
          );
        })}

        <mesh position={[0, 1.66, 0]}>
          <cylinderGeometry args={[0.065, 0.075, 0.14, 16]} />
          <meshStandardMaterial color={SKIN} roughness={0.7} />
        </mesh>

        <group ref={head} position={[0, 1.9, 0]}>
          <mesh scale={[0.96, 1.04, 0.96]}>
            <sphereGeometry args={[0.27, 40, 40]} />
            <meshStandardMaterial color={SKIN} roughness={0.65} />
          </mesh>

          {/* hair cap, tilted back so the face stays clear */}
          <mesh material={hairMat} position={[0, 0.015, -0.01]} rotation-x={-0.4}>
            <sphereGeometry args={[0.29, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          </mesh>
          <group ref={hair}>
            <mesh material={hairMat} position={[0, -0.2, -0.14]} scale={[1.05, 1.55, 0.6]}>
              <sphereGeometry args={[0.27, 32, 32]} />
            </mesh>
          </group>

          <group ref={eyes} position={[0, 0.01, 0]}>
            {[-0.09, 0.09].map((x) => (
              <group key={x} position={[x, 0, 0.242]}>
                <mesh scale={[1.2, 1, 0.5]}>
                  <sphereGeometry args={[0.04, 16, 16]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.3} />
                </mesh>
                <mesh position={[0, 0, 0.018]}>
                  <sphereGeometry args={[0.024, 16, 16]} />
                  <meshStandardMaterial color="#3a2016" roughness={0.1} />
                </mesh>
                <mesh position={[0.008, 0.008, 0.042]}>
                  <sphereGeometry args={[0.006, 8, 8]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            ))}
          </group>

          {[-0.09, 0.09].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.075, 0.255]} rotation-z={Math.PI / 2 - x}>
                <capsuleGeometry args={[0.008, 0.06, 4, 8]} />
                <meshStandardMaterial color="#3a2016" />
              </mesh>
              <mesh position={[x * 1.6, -0.07, 0.215]} scale={[1.3, 0.8, 0.3]}>
                <sphereGeometry args={[0.035, 12, 12]} />
                <meshBasicMaterial color="#ee8f8f" transparent opacity={0.45} depthWrite={false} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.045, 0.26]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial color="#e6b395" />
          </mesh>
          <mesh position={[0, -0.09, 0.248]} rotation-z={Math.PI * 1.2}>
            <torusGeometry args={[0.05, 0.009, 8, 20, Math.PI * 0.6]} />
            <meshStandardMaterial color="#b4535f" />
          </mesh>

          <group ref={crown} position={[0, 0.235, -0.02]} visible={false}>
            {Array.from({ length: 12 }, (_, n) => {
              const a = (n / 12) * Math.PI * 2;
              return (
                <mesh key={n} position={[Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2]}>
                  <dodecahedronGeometry args={[0.048]} />
                  <meshStandardMaterial color={["#e8a0b2", "#f1c66c", "#fff1e8"][n % 3]} />
                </mesh>
              );
            })}
          </group>
        </group>

        <mesh ref={schoolBag} position={[0, 1.28, -0.3]} visible={false}>
          <boxGeometry args={[0.36, 0.4, 0.18]} />
          <meshStandardMaterial color="#d9534f" />
        </mesh>
        <mesh ref={collegeBag} position={[0, 1.28, -0.3]} visible={false}>
          <boxGeometry args={[0.38, 0.44, 0.2]} />
          <meshStandardMaterial color="#6f4e91" />
        </mesh>
        <mesh ref={book} position={[0.42, 0.94, 0.08]} visible={false}>
          <boxGeometry args={[0.24, 0.32, 0.07]} />
          <meshStandardMaterial color="#f6d38b" />
        </mesh>
      </group>

      {textures.map((texture, n) => (
        <group key={n} ref={(el) => { signs.current[n] = el; }} visible={false} scale={0.8}>
          <mesh>
            <planeGeometry args={[4.2, 1.0]} />
            <meshBasicMaterial map={texture} />
          </mesh>
          {[-1.55, 1.55].map((x) => (
            <mesh key={x} position={[x, -2.4, -0.05]}>
              <boxGeometry args={[0.12, 3.8, 0.08]} />
              <meshStandardMaterial color="#6a4a34" />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}
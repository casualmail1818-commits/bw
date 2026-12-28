"use client";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import { Clone, Environment, useGLTF, useTexture } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import { getJourneyPosition } from "./Girl";

const FILES = {
  sky: "/assets/sky.hdr",
  color: "/assets/grass_color.jpg",
  normal: "/assets/grass_normal.jpg",
  rough: "/assets/grass_rough.jpg",
  tree: "/assets/tree.glb",
  flower: "/assets/flower.glb",
  car: "/assets/car.glb",
};
type Key = keyof typeof FILES;

function Ground() {
  const maps = useTexture({ map: FILES.color, normalMap: FILES.normal, roughnessMap: FILES.rough });
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    Object.values(maps).forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(20, 100);
      t.anisotropy = gl.capabilities.getMaxAnisotropy();
      t.needsUpdate = true;
    });
    maps.map.colorSpace = THREE.SRGBColorSpace;
  }, [maps, gl]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -2.005, -110]} receiveShadow>
      <planeGeometry args={[60, 300]} />
      <meshStandardMaterial {...maps} />
    </mesh>
  );
}

// places copies of any model beside the road, resized to the height we want
function Along({ url, count, height, offset, start = 0 }: { url: string; count: number; height: number; offset: number; start?: number }) {
  const { scene } = useGLTF(url);
  const group = useRef<THREE.Group>(null);
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const scale = height / Math.max(0.001, box.max.y - box.min.y);
    return { scale, lift: -box.min.y * scale };
  }, [scene, height]);

  useEffect(() => {
    const tweens = group.current!.children.map((child, i) =>
      gsap.from(child.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.2, delay: (i % 8) * 0.1, ease: "back.out(1.5)" }),
    );
    return () => tweens.forEach((t) => t.kill());
  }, []);

  return (
    <group ref={group}>
      {Array.from({ length: count }, (_, i) => {
        const z = -start - (i * (200 - start)) / count;
        const side = i % 2 ? 1 : -1;
        const x = getJourneyPosition(-z / 200).x + side * (offset + (i % 3) * 0.4);
        return (
          <group key={i} position={[x, -2, z]} rotation-y={i * 2.1}>
            <Clone object={scene} scale={fit.scale} position-y={fit.lift} castShadow />
          </group>
        );
      })}
    </group>
  );
}

export default function Realism() {
  const [have, setHave] = useState<Partial<Record<Key, boolean>>>({});

  useEffect(() => {
    let alive = true;
    Promise.all(
      (Object.keys(FILES) as Key[]).map(async (key) => {
        const ok = await fetch(FILES[key], { method: "HEAD" }).then((r) => r.ok).catch(() => false);
        return [key, ok] as const;
      }),
    ).then((list) => alive && setHave(Object.fromEntries(list)));
    return () => { alive = false; };
  }, []);

  return (
    <>
      {have.sky && <Suspense fallback={null}><Environment files={FILES.sky} environmentIntensity={0.6} /></Suspense>}
      {have.color && have.normal && have.rough && <Suspense fallback={null}><Ground /></Suspense>}
      {have.tree && <Suspense fallback={null}><Along url={FILES.tree} count={30} height={3.5} offset={4.8} /></Suspense>}
      {have.flower && <Suspense fallback={null}><Along url={FILES.flower} count={50} height={0.5} offset={1.4} /></Suspense>}
      {have.car && <Suspense fallback={null}><Along url={FILES.car} count={3} height={1.1} offset={5.5} start={140} /></Suspense>}
    </>
  );
}
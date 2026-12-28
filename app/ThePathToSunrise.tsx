"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import type { MotionValue } from "framer-motion";
import { pathToSunrise } from "./memories";

type PathSegment = {
  start: { x: number; y: number };
  control1: { x: number; y: number };
  control2: { x: number; y: number };
  end: { x: number; y: number };
};

type NavigatorWithMemory = Navigator & {
  deviceMemory?: number;
};

const PATH_SEGMENTS: PathSegment[] = [
  {
    start: { x: 74, y: 674 },
    control1: { x: 24, y: 548 },
    control2: { x: 132, y: 520 },
    end: { x: 125, y: 445 },
  },
  {
    start: { x: 125, y: 445 },
    control1: { x: 118, y: 370 },
    control2: { x: 210, y: 330 },
    end: { x: 184, y: 245 },
  },
  {
    start: { x: 184, y: 245 },
    control1: { x: 164, y: 180 },
    control2: { x: 164, y: 152 },
    end: { x: 180, y: 107 },
  },
];

const PATH_D =
  "M74 674 C24 548 132 520 125 445 C118 370 210 330 184 245 C164 180 164 152 180 107";

function subscribeReducedMotion(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

const STARS = Array.from({ length: 44 }, (_, index) => ({
  x: (index * 47.3 + 4) % 100,
  y: (index * 61.9 + 5) % 74,
  size: 1 + (index % 3),
  delay: (index % 9) * 0.22,
}));

const LAKE_STARS = Array.from({ length: 15 }, (_, index) => ({
  x: 12 + (index * 19.3) % 76,
  y: 52 + (index * 11.7) % 36,
  width: 8 + (index % 4) * 3,
}));

const FLOWERS = [
  { x: 92, y: 570, scale: 1 },
  { x: 114, y: 555, scale: 0.78 },
  { x: 137, y: 536, scale: 1.08 },
  { x: 150, y: 514, scale: 0.86 },
  { x: 148, y: 485, scale: 0.7 },
  { x: 162, y: 457, scale: 0.92 },
];

const CHECKPOINTS = [
  { progress: 0.34, point: { x: 135, y: 479 } },
  { progress: 0.68, point: { x: 177, y: 284 } },
  { progress: 0.88, point: { x: 177, y: 166 } },
] as const;

function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}

function easeInOut(value: number) {
  const next = clamp(value);
  return next < 0.5
    ? 4 * next * next * next
    : 1 - Math.pow(-2 * next + 2, 3) / 2;
}

function cubicPoint(
  segment: PathSegment,
  progress: number,
) {
  const t = clamp(progress);
  const inverse = 1 - t;
  const x =
    inverse * inverse * inverse * segment.start.x +
    3 * inverse * inverse * t * segment.control1.x +
    3 * inverse * t * t * segment.control2.x +
    t * t * t * segment.end.x;
  const y =
    inverse * inverse * inverse * segment.start.y +
    3 * inverse * inverse * t * segment.control1.y +
    3 * inverse * t * t * segment.control2.y +
    t * t * t * segment.end.y;
  return { x, y };
}

function approximateSegmentLength(segment: PathSegment) {
  let length = 0;
  let previous = segment.start;

  for (let index = 1; index <= 24; index += 1) {
    const point = cubicPoint(segment, index / 24);
    length += Math.hypot(point.x - previous.x, point.y - previous.y);
    previous = point;
  }

  return length;
}

const SEGMENT_LENGTHS = PATH_SEGMENTS.map(approximateSegmentLength);
const TOTAL_LENGTH = SEGMENT_LENGTHS.reduce(
  (sum, length) => sum + length,
  0,
);

function getPathPoint(progress: number) {
  const target = clamp(progress) * TOTAL_LENGTH;
  let remaining = target;

  for (let index = 0; index < PATH_SEGMENTS.length; index += 1) {
    const segmentLength = SEGMENT_LENGTHS[index];
    if (remaining <= segmentLength || index === PATH_SEGMENTS.length - 1) {
      return cubicPoint(
        PATH_SEGMENTS[index],
        segmentLength === 0 ? 0 : remaining / segmentLength,
      );
    }
    remaining -= segmentLength;
  }

  return PATH_SEGMENTS[PATH_SEGMENTS.length - 1].end;
}

function getProgressAtPointer(
  svg: SVGSVGElement,
  path: SVGPathElement,
  clientX: number,
  clientY: number,
) {
  const matrix = svg.getScreenCTM();
  if (!matrix) return 0;

  const point = svg.createSVGPoint();
  point.x = clientX;
  point.y = clientY;
  const local = point.matrixTransform(matrix.inverse());
  const total = path.getTotalLength();
  let nearestProgress = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (let index = 0; index <= 160; index += 1) {
    const pathPoint = path.getPointAtLength((total * index) / 160);
    const distance = Math.hypot(
      pathPoint.x - local.x,
      pathPoint.y - local.y,
    );
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestProgress = index / 160;
    }
  }

  return nearestProgress;
}

function PathLandscape({
  progress,
  reducedMotion,
  farX,
  farY,
  midX,
  midY,
  nearX,
  nearY,
  svgRef,
  pathRef,
}: {
  progress: number;
  reducedMotion: boolean;
  farX: MotionValue<number>;
  farY: MotionValue<number>;
  midX: MotionValue<number>;
  midY: MotionValue<number>;
  nearX: MotionValue<number>;
  nearY: MotionValue<number>;
  svgRef: React.RefObject<SVGSVGElement | null>;
  pathRef: React.RefObject<SVGPathElement | null>;
}) {
  const lanternPoint = useMemo(() => getPathPoint(progress), [progress]);
  const flowerBloom = clamp((progress - 0.34) / 0.16);
  const mistOpacity = progress < 0.68
    ? 1
    : 1 - clamp((progress - 0.68) / 0.18);
  const reflectionOpacity = clamp((progress - 0.68) / 0.12);
  const faithOpacity = clamp((progress - 0.88) / 0.12);
  const sunProgress = clamp((progress - 0.94) / 0.06);
  const climax = progress >= 1;

  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{
        scale: climax ? 0.86 : 1,
        y: climax ? 18 : 0,
      }}
      transition={{
        duration: reducedMotion ? 0.15 : 1.8,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="absolute inset-0 origin-[50%_54%]"
    >
      <motion.div
        style={{ x: farX, y: farY }}
        className="absolute inset-[-7%] bg-[linear-gradient(180deg,#080d20_0%,#17213a_40%,#29304a_72%,#111421_100%)]"
      />

      <motion.div
        style={{ x: farX, y: farY }}
        className="absolute inset-[-7%]"
      >
        {STARS.map((star, index) => (
          <motion.span
            key={index}
            className="absolute rounded-full bg-[#fff4cf]"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              boxShadow: "0 0 8px rgba(255,244,207,.55)",
            }}
            animate={
              reducedMotion
                ? { opacity: 0.58 }
                : { opacity: [0.22, 0.92, 0.22] }
            }
            transition={{
              duration: 3.2 + (index % 4) * 0.35,
              delay: star.delay,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </motion.div>

      <motion.div
        style={{ x: midX, y: midY }}
        className="absolute inset-[-5%]"
      >
        <svg
          viewBox="0 0 360 760"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="pathSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#091126" />
              <stop offset="58%" stopColor="#25314a" />
              <stop offset="100%" stopColor="#121723" />
            </linearGradient>
            <linearGradient id="pathMountain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3f4962" />
              <stop offset="100%" stopColor="#171d2c" />
            </linearGradient>
            <linearGradient id="pathLake" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3e5068" />
              <stop offset="100%" stopColor="#101726" />
            </linearGradient>
            <radialGradient id="pathSunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff5c7" />
              <stop offset="46%" stopColor="#f2c773" />
              <stop offset="100%" stopColor="#c66c55" stopOpacity=".12" />
            </radialGradient>
            <filter id="pathGlow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width="360" height="760" fill="url(#pathSky)" />

          <motion.g
            initial={false}
            animate={{ opacity: faithOpacity }}
            transition={{ duration: reducedMotion ? 0.15 : 1.4 }}
          >
            <rect width="360" height="760" fill="url(#pathSky)" />
            <rect width="360" height="760" fill="#9f6072" opacity=".34" />
            <rect width="360" height="760" fill="#dc9a73" opacity=".18" />
          </motion.g>

          <path
            d="M0 390 L42 330 L78 356 L126 290 L174 348 L224 278 L278 342 L326 306 L360 344 L360 455 L0 455 Z"
            fill="url(#pathMountain)"
            opacity=".88"
          />
          <path
            d="M0 424 L58 364 L102 398 L154 334 L208 398 L266 350 L320 392 L360 366 L360 470 L0 470 Z"
            fill="#20283a"
            opacity=".96"
          />
          <path
            d="M0 458 C96 433 164 469 246 448 C298 435 334 445 360 433 L360 760 L0 760 Z"
            fill="url(#pathLake)"
          />

          <motion.g
            initial={false}
            animate={{ opacity: reflectionOpacity }}
            transition={{ duration: reducedMotion ? 0.15 : 1.2 }}
          >
            {LAKE_STARS.map((star, index) => (
              <line
                key={index}
                x1={star.x * 3.6}
                y1={470 + star.y * 2.8}
                x2={(star.x * 3.6) + star.width}
                y2={470 + star.y * 2.8}
                stroke="#dfe8ff"
                strokeOpacity=".23"
                strokeWidth="1"
              />
            ))}
          </motion.g>

          <motion.circle
            cx="180"
            cy="430"
            r="34"
            fill="url(#pathSunGlow)"
            initial={false}
            animate={{
              cy: 430 - sunProgress * 118,
              opacity: sunProgress,
              scale: 0.72 + sunProgress * 0.28,
            }}
            transition={{
              duration: reducedMotion ? 0.15 : 1.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "180px 430px" }}
          />

          <motion.path
            d="M-40 214 C58 165 112 229 206 182 C282 145 330 192 408 151"
            fill="none"
            stroke="#c9d0dd"
            strokeWidth="26"
            strokeLinecap="round"
            opacity=".16"
            initial={false}
            animate={{
              opacity: mistOpacity * 0.18,
              x: reducedMotion ? 0 : ["-2%", "2%", "-2%"],
            }}
            transition={{
              duration: 16,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.path
            d="M-50 484 C62 438 128 506 228 460 C302 426 346 480 424 442"
            fill="none"
            stroke="#d9d6d5"
            strokeWidth="34"
            strokeLinecap="round"
            opacity=".14"
            initial={false}
            animate={{
              opacity: mistOpacity * 0.14,
              x: reducedMotion ? 0 : ["2%", "-2%", "2%"],
            }}
            transition={{
              duration: 20,
              repeat: reducedMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
          />

          <path
            d={PATH_D}
            fill="none"
            stroke="#d9bd7a"
            strokeOpacity=".18"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <motion.path
            ref={pathRef}
            d={PATH_D}
            pathLength="1"
            fill="none"
            stroke="#e5c780"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="1"
            strokeDashoffset={1 - progress}
            filter="url(#pathGlow)"
          />

          {CHECKPOINTS.map((checkpoint, index) => (
            <motion.g
              key={index}
              initial={false}
              animate={{
                opacity: progress >= checkpoint.progress ? 1 : 0.32,
                scale: progress >= checkpoint.progress ? 1 : 0.72,
              }}
              transition={{ duration: reducedMotion ? 0.15 : 0.7 }}
              style={{
                transformOrigin: `${checkpoint.point.x}px ${checkpoint.point.y}px`,
              }}
            >
              <circle
                cx={checkpoint.point.x}
                cy={checkpoint.point.y}
                r="8"
                fill="#f6d78f"
                opacity=".28"
              />
              <circle
                cx={checkpoint.point.x}
                cy={checkpoint.point.y}
                r="3.5"
                fill="#fff2c4"
              />
            </motion.g>
          ))}

          <motion.g
            initial={false}
            animate={{ scale: flowerBloom, opacity: flowerBloom }}
            transition={{ duration: reducedMotion ? 0.15 : 0.9 }}
            style={{ transformOrigin: "130px 536px" }}
          >
            {FLOWERS.map((flower, index) => (
              <g
                key={index}
                transform={`translate(${flower.x} ${flower.y}) scale(${flower.scale})`}
              >
                <path d="M0 17 C0 9 2 4 6 0" fill="none" stroke="#6d815d" strokeWidth="1.5" />
                <circle cx="6" cy="0" r="4" fill="#dfb2a5" />
                <circle cx="1" cy="-3" r="3.5" fill="#eed0c1" />
                <circle cx="10" cy="-4" r="3.5" fill="#d39a91" />
                <circle cx="6" cy="-7" r="3.2" fill="#f2d3bb" />
              </g>
            ))}
          </motion.g>

          <motion.g
            initial={false}
            animate={{
              x: lanternPoint.x,
              y: lanternPoint.y + (climax ? -64 : 0),
              scale: climax ? 1.15 : 1,
            }}
            transition={{
              duration: reducedMotion ? 0.15 : 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
            filter="url(#pathGlow)"
          >
            <ellipse cx="0" cy="0" rx="14" ry="14" fill="#f5d78e" opacity=".12" />
            <circle cx="0" cy="0" r="6" fill="#fff4c9" />
            <circle cx="0" cy="0" r="2.8" fill="#d9a846" />
          </motion.g>
        </svg>
      </motion.div>

      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute inset-[-9%] bg-[radial-gradient(circle_at_50%_82%,rgba(210,181,116,.12),transparent_38%)]"
      />

      <motion.svg
        ref={svgRef}
        viewBox="0 0 360 760"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
      >
        <path d={PATH_D} fill="none" stroke="transparent" strokeWidth="28" />
      </motion.svg>
    </motion.div>
  );
}

export default function ThePathToSunrise({
  onStart,
}: {
  onStart: () => void;
}) {
  const [progress, setProgress] = useState(0);
  const [checkpointIndex, setCheckpointIndex] = useState<number | null>(null);
  const [walking, setWalking] = useState(false);
  const [replayVisible, setReplayVisible] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const progressRef = useRef(0);
  const triggeredRef = useRef(new Set<number>());
  const draggingRef = useRef(false);
  const walkAnimationRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, {
    stiffness: 38,
    damping: 24,
    mass: 0.8,
  });
  const smoothPointerY = useSpring(pointerY, {
    stiffness: 38,
    damping: 24,
    mass: 0.8,
  });
  const farX = useTransform(smoothPointerX, [-1, 1], [6, -6]);
  const farY = useTransform(smoothPointerY, [-1, 1], [4, -4]);
  const midX = useTransform(smoothPointerX, [-1, 1], [13, -13]);
  const midY = useTransform(smoothPointerY, [-1, 1], [8, -8]);
  const nearX = useTransform(smoothPointerX, [-1, 1], [22, -22]);
  const nearY = useTransform(smoothPointerY, [-1, 1], [13, -13]);

  const setProgressValue = useCallback((value: number) => {
    const next = clamp(value);
    progressRef.current = next;
    setProgress(next);
  }, []);

  const cancelWalk = useCallback(() => {
    if (walkAnimationRef.current) {
      window.cancelAnimationFrame(walkAnimationRef.current);
      walkAnimationRef.current = 0;
    }
    setWalking(false);
  }, []);

  const reset = useCallback(() => {
    cancelWalk();
    triggeredRef.current.clear();
    setCheckpointIndex(null);
    setReplayVisible(false);
    setProgressValue(0);
  }, [cancelWalk, setProgressValue]);

  const walkForMe = useCallback(() => {
    cancelWalk();
    setWalking(true);
    const start = progressRef.current;
    const startTime = performance.now();
    const duration = reducedMotion ? 900 : 5200;

    const tick = (now: number) => {
      const elapsed = clamp((now - startTime) / duration);
      const next = start + (1 - start) * easeInOut(elapsed);
      setProgressValue(next);

      if (elapsed < 1) {
        walkAnimationRef.current = window.requestAnimationFrame(tick);
      } else {
        walkAnimationRef.current = 0;
        setWalking(false);
      }
    };

    walkAnimationRef.current = window.requestAnimationFrame(tick);
  }, [cancelWalk, reducedMotion, setProgressValue]);

  useEffect(() => {
    const thresholds = [0.34, 0.68, 0.88];
    thresholds.forEach((threshold, index) => {
      if (
        progress >= threshold &&
        !triggeredRef.current.has(index)
      ) {
        triggeredRef.current.add(index);
        setCheckpointIndex(index);
      }
    });

    if (progress >= 1 && !triggeredRef.current.has(3)) {
      triggeredRef.current.add(3);
      setCheckpointIndex(null);
      setReplayVisible(true);
    }
  }, [progress]);

  useEffect(() => {
    return () => {
      if (walkAnimationRef.current) {
        window.cancelAnimationFrame(walkAnimationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let raf = 0;
    let paused = document.hidden;
    let width = 1;
    let height = 1;
    let pixelRatio = 1;
    let resizeObserver: ResizeObserver | null = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const navigatorWithMemory = navigator as NavigatorWithMemory;
      const weakPhone =
        window.innerWidth <= 480 ||
        (navigator.hardwareConcurrency ?? 8) <= 4 ||
        (navigatorWithMemory.deviceMemory ?? 8) <= 4;
      pixelRatio = Math.min(
        window.devicePixelRatio,
        weakPhone ? 1 : 1.5,
      );
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const handleVisibility = () => {
      paused = document.hidden;
    };

    const draw = (now: number) => {
      if (!paused) {
        context.clearRect(0, 0, width, height);
        const currentProgress = progressRef.current;
        const weakPhone =
          window.innerWidth <= 480 ||
          (navigator.hardwareConcurrency ?? 8) <= 4 ||
          ((navigator as NavigatorWithMemory).deviceMemory ?? 8) <= 4;
        const fireflyCount = weakPhone ? 10 : 28;

        if (currentProgress >= 0.34) {
          const bloom = clamp((currentProgress - 0.34) / 0.16);
          for (let index = 0; index < fireflyCount; index += 1) {
            const phase =
              (now * (0.00008 + (index % 4) * 0.000012) +
                index * 0.137) %
              1;
            const x =
              width * (0.08 + ((index * 37.7) % 84) / 100);
            const y =
              height * (0.82 - phase * 0.46) +
              Math.sin(now * 0.0011 + index) * 4;
            const opacity =
              bloom * (0.28 + Math.sin(now * 0.002 + index) * 0.22);
            context.beginPath();
            context.fillStyle = `rgba(255,218,132,${Math.max(0, opacity)})`;
            context.shadowBlur = 9;
            context.shadowColor = "rgba(255,218,132,.7)";
            context.arc(x, y, 1 + (index % 3) * 0.38, 0, Math.PI * 2);
            context.fill();
          }
        }

        context.shadowBlur = 0;
        if (currentProgress >= 1) {
          const birdCount = weakPhone ? 3 : 7;
          for (let index = 0; index < birdCount; index += 1) {
            const travel =
              (now * 0.000065 + index * 0.16) % 1;
            const x = width * travel;
            const y =
              height * (0.15 + (index % 3) * 0.045) +
              Math.sin(now * 0.001 + index) * 3;
            context.beginPath();
            context.strokeStyle = "rgba(25,24,34,.72)";
            context.lineWidth = 1.2;
            context.moveTo(x - 7, y);
            context.quadraticCurveTo(x - 3, y - 4, x, y);
            context.quadraticCurveTo(x + 4, y - 4, x + 8, y);
            context.stroke();
          }
        }
      }

      raf = window.requestAnimationFrame(draw);
    };

    resize();
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }
    document.addEventListener("visibilitychange", handleVisibility);
    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [reducedMotion]);

  const updateFromPointer = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const svg = svgRef.current;
      const path = pathRef.current;
      if (!svg || !path) return;

      const next = getProgressAtPointer(
        svg,
        path,
        event.clientX,
        event.clientY,
      );
      setProgressValue(next);
    },
    [setProgressValue],
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (
        progressRef.current >= 1 ||
        (event.target as HTMLElement).closest("button")
      ) {
        return;
      }

      event.preventDefault();
      cancelWalk();
      draggingRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      updateFromPointer(event);
    },
    [cancelWalk, updateFromPointer],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = clamp(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -1,
        1,
      );
      const y = clamp(
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
        -1,
        1,
      );
      pointerX.set(x);
      pointerY.set(y);

      if (!draggingRef.current) return;
      event.preventDefault();
      updateFromPointer(event);
    },
    [pointerX, pointerY, updateFromPointer],
  );

  const handlePointerUp = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    },
    [],
  );

  const handleContextMenu = useCallback(
    (event: React.MouseEvent<HTMLElement>) => event.preventDefault(),
    [],
  );

  const activeCheckpoint =
    progress < 1 && checkpointIndex !== null
      ? pathToSunrise.checkpoints[checkpointIndex]
      : null;

  return (
    <MotionConfig reducedMotion="never">
      <main
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={() => {
          draggingRef.current = false;
        }}
        onContextMenu={handleContextMenu}
        className="relative isolate min-h-dvh overflow-hidden bg-[#080d20] text-[#f8efdc] select-none"
        style={{
          touchAction: "none",
          WebkitTouchCallout: "none",
          WebkitUserSelect: "none",
        }}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />

        <PathLandscape
          progress={progress}
          reducedMotion={reducedMotion}
          farX={farX}
          farY={farY}
          midX={midX}
          midY={midY}
          nearX={nearX}
          nearY={nearY}
          svgRef={svgRef}
          pathRef={pathRef}
        />

        <section className="relative z-10 flex min-h-dvh flex-col items-center justify-between px-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-[calc(env(safe-area-inset-top)+1.25rem)] text-center">
          <div className="w-full">
            <p className="text-[0.68rem] tracking-[0.34em] text-[#d9c59b]/70">
              {pathToSunrise.eyebrow}
            </p>
            <AnimatePresence mode="wait">
              {activeCheckpoint && (
                <motion.div
                  key={checkpointIndex}
                  initial={{ opacity: 0, y: 14, filter: "blur(7px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -12, filter: "blur(7px)" }}
                  transition={{
                    duration: reducedMotion ? 0.15 : 0.9,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mx-auto mt-5 max-w-[19rem] rounded-full border border-[#d7b86b]/25 bg-[#080d20]/35 px-5 py-3 backdrop-blur-sm"
                >
                  <p className="text-[0.62rem] tracking-[0.28em] text-[#d9c59b]/65">
                    {activeCheckpoint.label}
                  </p>
                  <p className="mt-2 font-serif text-xl leading-7 text-[#f8efdc]/92">
                    {activeCheckpoint.message}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex w-full flex-col items-center">
            <AnimatePresence>
              {progress >= 1 && (
                <motion.div
                  key="climax"
                  initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0 }}
                  transition={{
                    delay: reducedMotion ? 0 : 0.85,
                    duration: reducedMotion ? 0.15 : 1.35,
                  }}
                  className="mb-5 max-w-sm"
                >
                  <p className="gold-script text-[clamp(2.15rem,10vw,4rem)] leading-[1.08]">
                    {pathToSunrise.climax}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {progress < 1 && (
              <motion.button
                type="button"
                onClick={walkForMe}
                disabled={walking}
                whileTap={{ scale: 0.97 }}
                className="min-h-11 touch-manipulation rounded-full border border-[#d7b86b]/45 bg-[#080d20]/45 px-7 py-3 text-sm tracking-[0.18em] text-[#f8efdc] backdrop-blur-sm disabled:opacity-55"
              >
                {walking
                  ? pathToSunrise.walking
                  : pathToSunrise.walkForMe}
              </motion.button>
            )}

            {progress >= 1 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: reducedMotion ? 0 : 1.45,
                  duration: reducedMotion ? 0.15 : 0.8,
                }}
                className="flex items-center gap-3"
              >
                {replayVisible && (
                  <button
                    type="button"
                    onClick={reset}
                    className="min-h-11 touch-manipulation rounded-full border border-[#d7b86b]/35 px-5 py-3 text-xs tracking-[0.16em] text-[#f8efdc]/75"
                  >
                    {pathToSunrise.replay}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onStart}
                  className="min-h-11 touch-manipulation rounded-full border border-[#d7b86b]/45 bg-[#080d20]/45 px-7 py-3 text-sm tracking-[0.18em] text-[#f8efdc] backdrop-blur-sm"
                >
                  {pathToSunrise.continue}
                </button>
              </motion.div>
            )}

            {progress < 1 && (
              <p className="mt-4 max-w-xs text-xs leading-5 text-[#f8efdc]/50">
                {pathToSunrise.dragHint}
              </p>
            )}
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}

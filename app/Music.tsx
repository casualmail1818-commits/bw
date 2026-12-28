"use client";
import { useEffect, useRef, useState } from "react";

export default function Music() {
  const audio = useRef<HTMLAudioElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);

  // phones only allow sound after a touch, so start on her first tap
  useEffect(() => {
    const start = (e: Event) => {
      if (button.current?.contains(e.target as Node)) return;
      if (audio.current) {
        audio.current.volume = 0.4;
        audio.current.play().catch(() => {});
      }
      window.removeEventListener("pointerup", start, true);
    };
    window.addEventListener("pointerup", start, true);
    return () => window.removeEventListener("pointerup", start, true);
  }, []);

  function toggle() {
    const a = audio.current!;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }

  return (
    <>
      <audio
        ref={audio}
        src="/audio/music.mp3"
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        ref={button}
        onClick={toggle}
        aria-label={playing ? "Mute music" : "Play music"}
        className="fixed right-3 top-12 z-50 h-11 w-11 rounded-full border border-amber-200/60 bg-black/50 text-xl text-amber-100"
      >
        {playing ? "🔊" : "🔇"}
      </button>
    </>
  );
}
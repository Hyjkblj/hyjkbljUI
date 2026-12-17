"use client";
import { useEffect, useRef } from "react";
import { createAsciiSharks, injectStyles } from "./AsciiSharksEngine.js";
import type { SharkSpec } from "./AsciiSharksEngine";

injectStyles();

export interface AsciiSharksProps {
  theme?: "light" | "dark";
  paused?: boolean;
  speed?: number;
  seed?: number;
  fishCount?: number | null;
  sharks?: SharkSpec[];
  showComposer?: boolean;
  height?: number | null;
  reducedMotion?: boolean | null;
  onSubmit?: (msg: { text: string; attachments: File[] }) => void;
  onVoiceInput?: (() => void) | null;
}

export function AsciiSharks(props: AsciiSharksProps) {
  const host = useRef<HTMLDivElement>(null);
  const inst = useRef<ReturnType<typeof createAsciiSharks> | null>(null);

  useEffect(() => {
    if (!host.current) return undefined;
    inst.current = createAsciiSharks(host.current, {
      theme: props.theme, paused: props.paused, speed: props.speed, seed: props.seed,
      fishCount: props.fishCount, sharks: props.sharks, showComposer: props.showComposer,
      height: props.height, reducedMotion: props.reducedMotion,
      onSubmit: props.onSubmit, onVoiceInput: props.onVoiceInput,
    });
    return () => {
      inst.current?.destroy();
      inst.current = null;
    };
  }, []);

  useEffect(() => {
    inst.current?.update({
      theme: props.theme, paused: props.paused, speed: props.speed, seed: props.seed,
      fishCount: props.fishCount, sharks: props.sharks, showComposer: props.showComposer,
      height: props.height, reducedMotion: props.reducedMotion,
      onSubmit: props.onSubmit, onVoiceInput: props.onVoiceInput,
    });
  }, [props.theme, props.paused, props.speed, props.seed, props.fishCount, props.sharks,
      props.showComposer, props.height, props.reducedMotion, props.onSubmit, props.onVoiceInput]);

  return <div ref={host} className="ash" />;
}
export default AsciiSharks;

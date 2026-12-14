import { useEffect, useRef } from "react";
import { createLiquidCallCta, injectStyles } from "./LiquidCallCtaEngine.js";
import type { LiquidCallCtaHandle, LiquidCallCtaOptions } from "./LiquidCallCtaEngine";

injectStyles();

/**
 * LiquidCallCta — a capsule that goes liquid under the pointer.
 *
 * The capsule is painted by a WebGL SDF on a transparent canvas, so the
 * neck between the pill and the pointer blob is a real distance-field
 * join, not a shadow. Three buttons, all local demo actions.
 */
export function LiquidCallCta(props: LiquidCallCtaOptions) {
  const host = useRef<HTMLDivElement>(null);
  const inst = useRef<LiquidCallCtaHandle | null>(null);

  // mount once — later prop changes go through update(), never a remount
  useEffect(() => {
    if (!host.current) return undefined;
    inst.current = createLiquidCallCta(host.current, {
      label: props.label,
      disabled: props.disabled,
      onAction: props.onAction,
      height: props.height,
      reducedMotion: props.reducedMotion,
    });
    return () => {
      if (inst.current) inst.current.destroy();
      inst.current = null;
    };
  }, []);

  useEffect(() => {
    if (inst.current) {
      inst.current.update({
        label: props.label,
        disabled: props.disabled,
        onAction: props.onAction,
        height: props.height,
        reducedMotion: props.reducedMotion,
      });
    }
  }, [props.label, props.disabled, props.onAction, props.height, props.reducedMotion]);

  return <div ref={host} className="lcc" />;
}

export default LiquidCallCta;

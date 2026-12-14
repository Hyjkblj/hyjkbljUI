import { createEffect, createSignal, onCleanup, onMount } from "solid-js";
import { createLiquidCallCta, injectStyles } from "./LiquidCallCtaEngine.js";

/** Solid entry. Same core, native lifecycle. */
export function LiquidCallCta(props) {
  let host;
  let inst = null;
  onMount(() => {
    injectStyles();
    inst = createLiquidCallCta(host, {
      label: props.label,
      disabled: props.disabled,
      height: props.height,
      reducedMotion: props.reducedMotion,
      onAction: props.onAction,
    });
  });
  createEffect(() => {
    if (!inst) return;
    inst.update({
      label: props.label,
      disabled: props.disabled,
      height: props.height,
      reducedMotion: props.reducedMotion,
      onAction: props.onAction,
    });
  });
  onCleanup(() => {
    if (inst) inst.destroy();
    inst = null;
  });
  return <div ref={host} class="lcc" />;
}
export default LiquidCallCta;

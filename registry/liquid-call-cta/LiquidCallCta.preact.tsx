import { useEffect, useRef } from "preact/hooks";
import { createLiquidCallCta, injectStyles } from "./LiquidCallCtaEngine.js";

/** Preact entry. Same core, native lifecycle. */
export function LiquidCallCta(props) {
  const host = useRef(null);
  const inst = useRef(null);
  useEffect(() => {
    injectStyles();
    inst.current = createLiquidCallCta(host.current, {
      label: props.label,
      disabled: props.disabled,
      height: props.height,
      reducedMotion: props.reducedMotion,
      onAction: props.onAction,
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
        height: props.height,
        reducedMotion: props.reducedMotion,
        onAction: props.onAction,
      });
    }
  }, [props.label, props.disabled, props.height, props.reducedMotion, props.onAction]);
  return <div ref={host} class="lcc" />;
}
export default LiquidCallCta;

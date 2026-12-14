import { useEffect, useRef } from "react";
import { createBotAvatars, injectStyles } from "./BotAvatarsEngine.js";

injectStyles();

export interface BotAvatarsProps {
  height?: number | null;
  reducedMotion?: boolean | null;
}

/**
 * BotAvatars — eighteen Canvas 2D agents that watch, work, or sleep.
 * Shape, material and mood are picked from the controls under the stage.
 */
export function BotAvatars(props: BotAvatarsProps) {
  const host = useRef<HTMLDivElement>(null);
  const inst = useRef<ReturnType<typeof createBotAvatars> | null>(null);

  useEffect(() => {
    if (!host.current) return undefined;
    inst.current = createBotAvatars(host.current, {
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
      inst.current.update({ height: props.height, reducedMotion: props.reducedMotion });
    }
  }, [props.height, props.reducedMotion]);

  return <div ref={host} className="bav" />;
}

export default BotAvatars;

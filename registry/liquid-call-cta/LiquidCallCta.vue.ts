import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { createLiquidCallCta, injectStyles } from "./LiquidCallCtaEngine.js";

/** Vue entry. Same core, native lifecycle. */
export const LiquidCallCta = defineComponent({
  name: "LiquidCallCta",
  props: {
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    height: { type: Number, default: null },
    reducedMotion: { type: Boolean, default: null },
    onAction: { type: Function, default: null },
  },
  setup(props) {
    const host = ref(null);
    let inst = null;
    const opts = () => ({
      label: props.label,
      disabled: props.disabled,
      height: props.height,
      reducedMotion: props.reducedMotion,
      onAction: props.onAction,
    });
    onMounted(() => {
      injectStyles();
      inst = createLiquidCallCta(host.value, opts());
    });
    watch(() => [props.label, props.disabled, props.height, props.reducedMotion, props.onAction], () => {
      if (inst) inst.update(opts());
    });
    onBeforeUnmount(() => {
      if (inst) inst.destroy();
      inst = null;
    });
    return () => h("div", { ref: host, class: "lcc" });
  },
});
export default LiquidCallCta;

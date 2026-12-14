<!-- Svelte entry. Same core, native lifecycle. -->
<script>
  import { onMount, onDestroy } from "svelte";
  import { createLiquidCallCta, injectStyles } from "./LiquidCallCtaEngine.js";

  export let label = undefined;
  export let disabled = false;
  export let height = null;
  export let reducedMotion = null;
  export let onAction = null;

  let host;
  let inst = null;
  const opts = () => ({ label, disabled, height, reducedMotion, onAction });

  onMount(() => {
    injectStyles();
    inst = createLiquidCallCta(host, opts());
  });

  $: if (inst) inst.update(opts());

  onDestroy(() => {
    if (inst) inst.destroy();
    inst = null;
  });
</script>

<div bind:this={host} class="lcc" />

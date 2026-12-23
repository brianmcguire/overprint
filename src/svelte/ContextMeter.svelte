<script>
  import View from "./svelte-view.svelte";
  const load = () => import("./solid.js").then((m) => m.ContextMeter);
  let props = $props();
</script>
<View {...props} {load} />

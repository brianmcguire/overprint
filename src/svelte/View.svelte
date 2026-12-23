<script>
  import { mount } from "./interop.js";
  let { load, ...props } = $props();
  let host = $state();
  let client;
  let latest = $derived({ ...props });

  $effect(() => {
    const next = latest;
    client?.update(next);
  });

  // Solid DOM templates cannot be created on a server. Effects never run during
  // server rendering, so the view module loads only when the host mounts.
  $effect(() => {
    const el = host;
    if (!el) return;
    let live = true;
    load().then((view) => {
      if (live) client = mount(el, view, latest);
    });
    return () => {
      live = false;
      client?.dispose();
      client = undefined;
    };
  });
</script>
<div bind:this={host}></div>

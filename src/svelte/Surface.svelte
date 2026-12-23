<script>
  import { surfaceProps } from "./interop.js";
  let { theme, density, finish, motion, children } = $props();
</script>
<div class="op" {...surfaceProps({ theme, density, finish, motion })}>{@render children?.()}</div>

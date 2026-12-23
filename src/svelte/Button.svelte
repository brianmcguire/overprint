<script>
  let { tone, pending, disabled, class: className, children, ...rest } = $props();
</script>
<button
  type="button"
  {...rest}
  class={["op-button", className]}
  data-tone={tone}
  disabled={Boolean(disabled || pending)}
  aria-busy={pending}
>{@render children?.()}</button>

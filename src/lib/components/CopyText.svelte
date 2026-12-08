<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { Check, Copy } from '@lucide/svelte';

  let { text, label, preview, rows = 4, expanded = false }: { text: string; label: string; preview: string; rows?: number; expanded?: boolean } = $props();
  let ready = $state(false);
  let open = $state(untrack(() => expanded));
  let status = $state<'idle' | 'copied' | 'failed'>('idle');
  let field = $state<HTMLTextAreaElement>();
  const id = $props.id();
  onMount(() => { ready = true; });

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      status = 'copied';
    } catch {
      open = true;
      status = 'failed';
      requestAnimationFrame(() => { field?.focus(); field?.select(); });
    }
  }
</script>

{#if ready}
  <button type="button" class="btn btn-outline btn-sm" onclick={copy}>
    {#if status === 'copied'}<Check size={16} aria-hidden="true" />{:else}<Copy size={16} aria-hidden="true" />{/if}
    {label}
  </button>
{/if}
<div aria-live="polite" class="text-sm text-muted">
  {#if status === 'copied'}<p class="mt-2">Skopírované do schránky.</p>{/if}
  {#if status === 'failed'}<p class="mt-2">Automatické kopírovanie sa nepodarilo. Skopírujte označený text ručne.</p>{/if}
</div>
<details class="mt-2" bind:open>
  <summary id={id} class="inline-link w-fit cursor-pointer py-1 text-xs">{preview}</summary>
  <textarea class="textarea mt-1 w-full resize-y text-sm" value={text} bind:this={field} readonly {rows} aria-labelledby={id}></textarea>
</details>
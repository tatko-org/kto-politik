<script lang="ts">
  import { ArrowUpRight } from '@lucide/svelte';
  import { formatDate } from '$lib/catalog';
  import type { Source } from '$lib/catalog-schema';
  let { source }: { source: Source } = $props();
</script>

<p class="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs leading-relaxed text-muted">
  <a class="inline-link" aria-label={`${source.publisher}: ${source.title}`} href={source.url} rel="noreferrer">{source.publisher} <ArrowUpRight size={12} class="mb-0.5 inline" aria-hidden="true" /></a>
  <span>Kontrola: <time datetime={source.checked}>{formatDate(source.checked)}</time></span>
</p>
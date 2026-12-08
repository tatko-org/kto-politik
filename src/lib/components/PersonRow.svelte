<script lang="ts">
  import { ArrowRight, ArrowUpRight, Search } from '@lucide/svelte';
  import { googleUrl } from '$lib/catalog';
  import PromptButton from './PromptButton.svelte';

  let { name, href, subtitle, description, note, badge, query, makePrompt, source }: {
    name: string;
    href: string;
    subtitle?: string;
    description: string;
    note?: string;
    badge?: string;
    query: string;
    makePrompt: (url: string) => string;
    source?: { url: string; label: string; text?: string };
  } = $props();
</script>

<li class="@container first:rounded-t-[inherit] last:rounded-b-[inherit]">
  <div class="relative grid gap-2 rounded-[inherit] p-4 hover:bg-secondary/50 focus-within:bg-secondary/50 @xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)_auto] @xl:items-start @xl:gap-4 sm:px-5">
    <div class="min-w-0 wrap-break-word">
      <a {href} class="person-link inline-flex items-baseline gap-1.5 font-bold hover:text-primary">
        <span>{name}</span><ArrowRight size={14} class="shrink-0 self-center text-primary" aria-hidden="true" />
      </a>
      {#if subtitle}<p class="mt-0.5 text-xs text-muted">{subtitle}</p>{/if}
    </div>
    <div class="min-w-0 text-sm wrap-break-word">
      <p class="font-semibold">{description}</p>
      {#if note}<p class="mt-0.5 text-xs text-muted">{note}</p>{/if}
      {#if badge}<span class="badge badge-sm badge-secondary mt-1.5">{badge}</span>{/if}
    </div>
    <div class="pointer-events-none relative z-10 flex min-w-0 flex-wrap items-center gap-2 @xl:justify-end [&>a]:pointer-events-auto [&>button]:pointer-events-auto">
      {#if source}
        <a class="inline-link text-sm" href={source.url} aria-label={`${source.label}: ${name}`} rel="noreferrer">{source.text ?? 'Zdroj'} <ArrowUpRight size={13} class="mb-0.5 inline" aria-hidden="true" /></a>
      {/if}
      <a class="btn btn-outline btn-sm" href={googleUrl(query)} aria-label={`Vyhľadať na Googli: ${name}`} rel="noreferrer"><Search size={15} aria-hidden="true" /> Vyhľadať</a>
      <PromptButton {name} {href} {makePrompt} />
    </div>
  </div>
</li>

<style>
  .person-link::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  .person-link:focus-visible {
    outline: none;
  }
  .person-link:focus-visible::after {
    outline: 2px solid #9a5329;
    outline-offset: -3px;
  }
</style>

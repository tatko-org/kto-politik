<script lang="ts">
  import { base } from '$app/paths';
  import '@fontsource-variable/inter';
  import '../app.css';
  import { page } from '$app/state';
  import { ArrowUpRight, Landmark } from '@lucide/svelte';
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();
  const links = [
    { label: 'Strany a hnutia', href: '/strany/' },
    { label: 'Politici', href: '/politici/' },
    { label: 'Voľby', href: '/volby/' },
    { label: 'Parlament', href: '/parlament/' },
    { label: 'Metodika', href: '/metodika/' }
  ];
</script>

<a class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-base-100 focus:p-3" href="#obsah">Preskočiť na obsah</a>
<header class="border-b border-line bg-base-100">
  <div class="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3.5 sm:min-h-18">
    <a class="flex items-center gap-2.5 text-lg font-extrabold tracking-tight" href={`${base}/`} aria-label="Kto je kto v politike – úvod">
      <span class="grid size-9 place-items-center rounded-lg bg-neutral text-neutral-content"><Landmark size={20} aria-hidden="true" /></span>
      <span>Kto je kto{' '}<span class="text-primary">v politike</span></span>
    </a>
    <nav aria-label="Hlavná navigácia" class="flex flex-wrap gap-1 sm:gap-2">
      {#each links as link (link.href)}
        <a href={base + link.href} aria-current={page.url.pathname.startsWith(base + link.href) ? 'page' : undefined}
          class="rounded-lg px-2.5 py-2 text-sm font-semibold text-muted hover:bg-base-200 aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-content sm:px-3.5">{link.label}</a>
      {/each}
    </nav>
  </div>
</header>

<main id="obsah" class="min-h-[65vh]" tabindex="-1">
  {@render children()}
</main>

<footer class="mt-16 border-t border-line bg-base-100 sm:mt-22">
  <div class="shell flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <p class="font-bold">Kto je kto v politike</p>
      <p class="mt-1 text-sm text-muted">Neoficiálny katalóg založený na verejných zdrojoch.</p>
    </div>
    <div class="flex flex-wrap gap-x-5 gap-y-3 text-sm">
      <a class="inline-link" href={`${base}/metodika/`}>Pokrytie a zdroje</a>
      <a class="inline-link inline-flex items-center gap-1.5" href={`${base}/metodika/#opravy`}>Nahlásiť opravu <ArrowUpRight size={14} aria-hidden="true" /></a>
    </div>
  </div>
</footer>
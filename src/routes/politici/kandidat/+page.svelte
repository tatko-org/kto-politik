<script lang="ts">
  import { base } from '$app/paths';
  import { browser } from '$app/environment';
  import { page } from '$app/state';
  import { ArrowLeft } from '@lucide/svelte';
  import { buildSourcePrompt } from '$lib/catalog';
  import CandidacyDetails from '$lib/components/CandidacyDetails.svelte';
  import ProfileTools from '$lib/components/ProfileTools.svelte';
  import type { ElectionSnapshot } from '$lib/election-schema';
  import { electionIds, elections } from '$lib/elections';
  import { candidacyContext, candidateHref, describeCandidacy, findCandidate, type Candidacy } from '$lib/person-records';

  const electionId = $derived(browser ? electionIds.find((id) => id === page.url.searchParams.get('volby')) : undefined);
  let result = $state<{ status: 'loading' | 'missing' | 'failed' } | { status: 'ready'; entry: Candidacy; href: string }>({ status: 'loading' });
  let retry = $state(0);

  $effect(() => {
    const id = electionId;
    const key = page.url.searchParams.get('zaznam');
    const name = page.url.searchParams.get('meno');
    retry;
    if (!id || !key || !name) {
      result = { status: 'missing' };
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    result = { status: 'loading' };
    void (async () => {
      try {
        const response = await fetch(`${base}/data/volby/${id}.json`, { signal });
        if (!response.ok) throw new Error(String(response.status));
        const snapshot: ElectionSnapshot = await response.json();
        if (signal.aborted) return;
        const row = findCandidate(snapshot, key, name);
        result = row ? {
          status: 'ready', entry: describeCandidacy(id, row, snapshot),
          href: new URL(base + candidateHref(id, row), window.location.origin).href
        } : { status: 'missing' };
      } catch {
        if (!signal.aborted) result = { status: 'failed' };
      }
    })();
    return () => controller.abort();
  });
</script>

<svelte:head>
  <title>{result.status === 'ready' ? result.entry.name : 'Profil osoby'} | Kto je kto v politike</title>
</svelte:head>

<div class="shell pt-7 sm:pt-10">
  <a class="inline-link inline-flex items-center gap-2 text-sm" href={base + (electionId ? `/volby/${electionId}/` : '/volby/')}><ArrowLeft size={16} aria-hidden="true" /> {electionId ? elections[electionId].title : 'Všetky voľby'}</a>
  {#if result.status === 'ready'}
    {@const { entry, href } = result}
    {@const context = candidacyContext(entry)}
    <header class="mt-5 rounded-2xl bg-neutral px-6 py-7 text-neutral-content sm:px-9 sm:py-9">
      <p class="eyebrow text-[#f3c9a5]">Profil osoby</p>
      <h1 class="page-title mt-3">{entry.name}</h1>
      <p class="mt-3 text-base text-[#e1e9e3] sm:text-lg">{elections[entry.id].title}</p>
    </header>
    <div class="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
      <CandidacyDetails entries={[entry]} />
      {#key href}<ProfileTools query={`"${entry.name}" ${context}`} prompt={buildSourcePrompt(entry.name, context, [entry.source.url], href)} />{/key}
    </div>
  {:else if result.status === 'missing'}
    <h1 class="section-title mt-5">Záznam sa nenašiel</h1>
    <p class="mt-2 text-muted">Skúste osobu vyhľadať v zozname kandidátov.</p>
  {:else if result.status === 'failed'}
    <h1 class="section-title mt-5">Záznam sa nepodarilo načítať</h1>
    <button class="btn btn-outline btn-sm mt-4" type="button" onclick={() => retry++}>Skúsiť znova</button>
  {:else}
    <h1 class="section-title mt-5">Profil osoby</h1>
    <p class="mt-2 text-muted" aria-live="polite">Načítava sa záznam…</p>
    <noscript><p class="mt-2 text-muted">Na zobrazenie kandidátskeho záznamu je potrebný JavaScript.</p></noscript>
  {/if}
</div>

<script lang="ts">
  import { onMount } from 'svelte';
  import { ArrowUpRight, ChevronLeft, ChevronRight } from '@lucide/svelte';
  import { normalizeSearch } from '$lib/catalog';
  import type { Candidate, ElectionSnapshot, ElectionSummary } from '$lib/election-schema';
  import { outcomeLabels, type ElectionId } from '$lib/elections';
  import DirectoryFilters from './DirectoryFilters.svelte';

  let { id, summary }: { id: ElectionId; summary: ElectionSummary } = $props();
  let snapshot = $state.raw<ElectionSnapshot>();
  let failure = $state(false);
  let query = $state('');
  let source = $state('');
  let area = $state('');
  let resultPage = $state(1);
  let resultsTitle = $state<HTMLHeadingElement>();
  const pageSize = 40;
  const fmt = new Intl.NumberFormat('sk-SK');
  const isLocal = $derived(summary.areas.length > 0);
  const sourceSelect = $derived({
    label: isLocal ? 'Typ mandátu' : 'Kandidátna listina', parameter: isLocal ? 'mandat' : 'listina',
    options: [{ value: '', label: isLocal ? 'Všetky typy mandátov' : 'Všetky kandidátne listiny' },
      ...summary.sources.map(({ label }, i) => ({ value: String(i + 1), label }))]
  });
  const areaSelect = $derived(isLocal ? {
    label: id === 'vuc-2026' ? 'Samosprávny kraj' : 'Okres', parameter: 'oblast', options: [
      { value: '', label: id === 'vuc-2026' ? 'Všetky kraje' : 'Všetky okresy' },
      ...summary.areas.map((label, i) => ({ value: String(i + 1), label })).sort((a, b) => a.label.localeCompare(b.label, 'sk'))
    ]
  } : {
    label: 'Výsledok', parameter: 'vysledok', options: [
      { value: '', label: 'Všetky kandidatúry' },
      ...Object.entries(outcomeLabels).filter(([value]) => value !== 'list-withdrawn' || id === 'ep-2024')
        .map(([value, label]) => ({ value, label })),
      { value: 'no-note', label: 'Bez volebnej poznámky' }
    ]
  });

  async function fetchCandidates(signal?: AbortSignal) {
    failure = false;
    try {
      const response = await fetch(`/data/volby/${id}.json`, { signal });
      if (!response.ok) throw new Error(String(response.status));
      snapshot = await response.json() as ElectionSnapshot;
    } catch (error) {
      if (!signal?.aborted) failure = true;
    }
  }
  onMount(() => {
    const controller = new AbortController();
    void fetchCandidates(controller.signal);
    return () => controller.abort();
  });

  const indexed = $derived.by(() => {
    if (!snapshot) return [];
    const { nominations, areas, places, candidates } = snapshot;
    return candidates.map((row) => {
      const [first, last, , nomination, , region, place] = row;
      return { row, key: normalizeSearch(`${first} ${last} ${nominations[nomination]} ${region === null ? '' : areas[region]} ${place === null ? '' : places[place]}`) };
    });
  });
  const filtered = $derived.by(() => {
    const tokens = normalizeSearch(query).split(' ').filter(Boolean);
    const sourceIndex = Number(source) - 1;
    const areaIndex = Number(area) - 1;
    const found: Candidate[] = [];
    for (const { row, key } of indexed) {
      if (source && row[4] !== sourceIndex) continue;
      if (area && (isLocal ? row[5] !== areaIndex : (row[8] ?? 'no-note') !== area)) continue;
      if (tokens.some((token) => !key.includes(token))) continue;
      found.push(row);
    }
    return found;
  });
  const pageCount = $derived(Math.max(1, Math.ceil(filtered.length / pageSize)));
  const pageNumber = $derived(Math.min(resultPage, pageCount));
  const visible = $derived(filtered.slice((pageNumber - 1) * pageSize, pageNumber * pageSize));
  $effect(() => { query; source; area; resultPage = 1; });

  function goToPage(page: number) {
    resultPage = page;
    resultsTitle?.focus();
  }
</script>

<div class="mt-6">
  <DirectoryFilters bind:query bind:first={source} bind:second={area}
    placeholder={isLocal ? 'Meno, nominácia alebo obec' : 'Meno, strana alebo koalícia'} firstSelect={sourceSelect} secondSelect={areaSelect} />
</div>
{#if snapshot}
  <div class="mt-5 mb-3 flex flex-wrap items-baseline justify-between gap-2">
    <h2 class="section-title" tabindex="-1" bind:this={resultsTitle}>Kandidatúry</h2>
    <p class="text-sm text-muted" aria-live="polite">Počet záznamov: <strong class="text-base-content">{fmt.format(filtered.length)}</strong> z {fmt.format(summary.count)}</p>
  </div>
  {#if visible.length}
    <ul class="surface divide-y divide-line" aria-label="Výsledky vyhľadávania kandidátov">
      {#each visible as [first, last, number, nomination, sourceId, region, place, district, outcome] (`${sourceId}:${region}:${place}:${district}:${number}`)}
        {@const citation = snapshot.sources[sourceId]}
        <li class="grid gap-2 p-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)_auto] sm:items-start sm:gap-4 sm:px-5">
          <div class="min-w-0">
            <p class="font-bold">{first} {last}</p>
            <p class="mt-0.5 text-xs text-muted">Č. kandidáta {number}{district === null ? '' : ` · obvod ${district}`}</p>
          </div>
          <div class="min-w-0 text-sm wrap-break-word">
            <p class="font-semibold">{snapshot.nominations[nomination]}</p>
            {#if region !== null}<p class="mt-0.5 text-xs text-muted">{place === null ? '' : `${snapshot.places[place]} · `}{snapshot.areas[region]} · {citation.label}</p>{/if}
            {#if outcome}<span class="badge badge-sm badge-secondary mt-1.5">{outcomeLabels[outcome]}</span>{/if}
          </div>
          <a class="inline-link w-fit text-sm" href={citation.url} aria-label={`Zdroj kandidatúry: ${first} ${last} · ${citation.label}`} rel="noreferrer">Zdroj <ArrowUpRight size={13} class="mb-0.5 inline" aria-hidden="true" /></a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="surface p-5 text-muted">Žiadna kandidatúra nezodpovedá vyhľadávaniu. Skúste iný výraz alebo zrušte filtre.</p>
  {/if}
  {#if pageCount > 1}
    <nav class="mt-4 flex flex-wrap items-center justify-between gap-2" aria-label="Stránkovanie kandidatúr">
      <button class="btn btn-outline btn-sm" type="button" disabled={pageNumber <= 1} onclick={() => goToPage(pageNumber - 1)}><ChevronLeft size={16} aria-hidden="true" /> Predchádzajúca</button>
      <span class="text-sm text-muted" aria-live="polite">Strana {fmt.format(pageNumber)} z {fmt.format(pageCount)}</span>
      <button class="btn btn-outline btn-sm" type="button" disabled={pageNumber >= pageCount} onclick={() => goToPage(pageNumber + 1)}>Ďalšia <ChevronRight size={16} aria-hidden="true" /></button>
    </nav>
  {/if}
{:else if failure}
  <div class="surface mt-4 flex flex-wrap items-center gap-3 p-5" role="alert">
    <p>Kandidatúry sa nepodarilo načítať. Môžete použiť oficiálne zoznamy uvedené vyššie.</p>
    <button class="btn btn-outline btn-sm" type="button" onclick={() => fetchCandidates()}>Skúsiť znova</button>
  </div>
{:else}
  <p class="surface mt-4 p-5 text-sm text-muted" aria-live="polite">Načítava sa zoznam kandidatúr…</p>
  <noscript><p class="mt-2 text-sm text-muted">Interaktívny zoznam vyžaduje JavaScript. Bez neho použite vyššie uvedené oficiálne zdroje.</p></noscript>
{/if}
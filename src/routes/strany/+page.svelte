<script lang="ts">
  import { base } from '$app/paths';
  import { ArrowRight, BadgeCheck } from '@lucide/svelte';
  import DirectoryFilters from '$lib/components/DirectoryFilters.svelte';
  import { coalitions2023, hasEuropeanRepresentation, matchesSearch, parties, partyTypes } from '$lib/catalog';

  const types = { label: 'Typ subjektu', parameter: 'typ', options: [
    { value: '', label: 'Všetky typy' },
    ...Object.entries(partyTypes).map(([value, label]) => ({ value, label }))
  ] };
  const representation = { label: 'Zastúpenie', parameter: 'zastupenie', options: [
    { value: '', label: 'Bez filtra zastúpenia' },
    { value: 'ep', label: 'Vnútroštátna strana podľa EP' },
    { value: 'nrsr-2023', label: 'Mandáty z volieb NR SR 2023' }
  ] };
  const inEP = new Set(parties.filter(hasEuropeanRepresentation).map((party) => party.id));
  const coalitionParties = new Set(coalitions2023.flatMap((coalition) => coalition.partyIds));
  let query = $state('');
  let type = $state('');
  let seats = $state('');
  const filtered = $derived(parties.filter((party) =>
    matchesSearch(query, party.name, party.abbreviation, party.mandates2023?.ballotLabel) &&
    (!type || type === party.type) &&
    (!seats || (seats === 'ep' ? inEP.has(party.id) : !!party.mandates2023 || coalitionParties.has(party.id)))
  ));
</script>

<svelte:head>
  <title>Strany a hnutia | Kto je kto v politike</title>
  <meta name="description" content="Zoznam aktívnych slovenských politických strán a hnutí podľa registra Ministerstva vnútra SR." />
</svelte:head>

<div class="shell pt-9 sm:pt-14">
  <p class="eyebrow text-primary">Adresár politických subjektov</p>
  <h1 class="page-title mt-3">Strany a hnutia</h1>
  <p class="mt-4 max-w-2xl leading-relaxed text-muted">Aktívne subjekty podľa registra Ministerstva vnútra SR. Zápis v registri neznamená, že subjekt má zastúpenie v parlamente.</p>

  <div class="mt-7 sm:mt-9"><DirectoryFilters bind:query bind:first={type} bind:second={seats} placeholder="Názov alebo skratka" firstSelect={types} secondSelect={representation} /></div>
  <p class="mt-5 mb-3 text-sm text-muted" aria-live="polite">Počet subjektov: <strong class="text-base-content">{filtered.length}</strong> z {parties.length} · zoradené abecedne</p>
  {#if filtered.length}
    <ul class="grid gap-3 md:grid-cols-2 lg:grid-cols-3" aria-label="Politické strany a hnutia">
      {#each filtered as party (party.id)}
        <li class="surface min-w-0 overflow-hidden">
          <a href={`${base}/strany/${party.slug}/`} class="group flex h-full flex-col gap-3 p-4 hover:bg-secondary/50 focus-visible:outline-offset-[-3px] sm:p-5">
            <div class="flex items-start justify-between gap-2">
              <div><p class="text-xs font-semibold text-muted">{party.type ? partyTypes[party.type] : 'Politický subjekt'}</p><h2 class="mt-1 font-bold tracking-tight group-hover:text-primary">{party.name}</h2></div>
              <ArrowRight size={17} class="mt-1 shrink-0 text-primary" aria-hidden="true" />
            </div>
            <div class="mt-auto flex flex-wrap gap-1.5">
              <span class="badge badge-secondary badge-sm"><BadgeCheck size={12} aria-hidden="true" /> Aktívny v registri</span>
              {#if inEP.has(party.id)}<span class="badge badge-outline badge-sm text-primary">Podľa EP</span>{/if}
              {#if party.mandates2023 || coalitionParties.has(party.id)}<span class="badge badge-outline badge-sm text-primary">Voľby NR SR 2023</span>{/if}
            </div>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="surface p-6 text-muted">Žiadny subjekt nezodpovedá vyhľadávaniu. Skúste iný výraz alebo zrušte filtre.</p>
  {/if}
</div>
<script lang="ts">
  import { base } from '$app/paths';
  import { ArrowLeft, BadgeCheck } from '@lucide/svelte';
  import CatalogPersonRow from '$lib/components/CatalogPersonRow.svelte';
  import PartyCandidates from '$lib/components/PartyCandidates.svelte';
  import SourceLink from '$lib/components/SourceLink.svelte';
  import { formatDate, partyTypes, relationshipLabels } from '$lib/catalog';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const party = $derived(data.party);
</script>

<svelte:head>
  <title>{party.name} | Strany a hnutia</title>
  <meta name="description" content={`Výpis z registra, doložené osoby a volebné údaje: ${party.name}.`} />
</svelte:head>

<div class="shell pt-7 sm:pt-10">
  <a class="inline-link inline-flex items-center gap-2 text-sm" href={`${base}/strany/`}><ArrowLeft size={16} aria-hidden="true" /> Všetky strany a hnutia</a>
  <header class="mt-5 rounded-2xl bg-neutral px-6 py-7 text-neutral-content sm:px-9 sm:py-9">
    <p class="eyebrow text-[#f3c9a5]">{party.type ? partyTypes[party.type] : 'Politický subjekt'}</p>
    <h1 class="page-title mt-3">{party.name}</h1>
    <div class="mt-5 flex flex-wrap items-center gap-2">
      <span class="badge badge-secondary"><BadgeCheck size={14} aria-hidden="true" /> Aktívny v registri</span>
      {#if party.abbreviation}<span class="badge badge-outline text-[#e1e9e3]">Skratka: {party.abbreviation}</span>{/if}
    </div>
  </header>

  <div class="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
    <div class="min-w-0">
    <section class="surface min-w-0 overflow-hidden" aria-labelledby="osoby">
      <div class="p-5 sm:p-6">
        <h2 class="section-title" id="osoby">Osoby doložené v katalógu</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted">Tieto profily majú v katalógu doloženú väzbu na subjekt. Nejde o zoznam jeho členov.</p>
      </div>
      {#if data.profiles.length}
        <ul class="divide-y divide-line border-t border-line">
          {#each data.profiles as { person, links } (person.slug)}
            <CatalogPersonRow {person} label={links.map((link) => `${relationshipLabels[link.kind]}${link.until ? ' (bývalá)' : ''}`).join(' · ')} />
          {/each}
        </ul>
      {:else}
        <p class="border-t border-line p-5 text-sm text-muted sm:px-6">V katalógu zatiaľ nie je doložená žiadna osoba pre tento subjekt.</p>
      {/if}
    </section>
    <PartyCandidates lists={data.candidateLists} />
    </div>

    <div class="grid gap-5">
      <section class="surface p-5 sm:p-6" aria-labelledby="register">
        <h2 class="text-lg font-bold tracking-tight" id="register">Zápis v registri</h2>
        <dl class="my-3 grid gap-2 text-sm">
          <div class="flex flex-wrap justify-between gap-x-3 gap-y-1"><dt class="text-muted">Právny stav</dt><dd class="font-semibold">Aktívny podľa registra</dd></div>
          {#if party.registeredOn}
            <div class="flex flex-wrap justify-between gap-x-3 gap-y-1"><dt class="text-muted">Registrácia</dt><dd class="font-semibold"><time datetime={party.registeredOn}>{formatDate(party.registeredOn)}</time></dd></div>
          {/if}
        </dl>
        <SourceLink source={party.registry} />
      </section>

      <section class="surface p-5 sm:p-6" aria-labelledby="zastupenie">
        <h2 class="text-lg font-bold tracking-tight" id="zastupenie">Zastúpenie a voľby</h2>
        {#if data.inEP}
          <p class="mt-2 text-sm text-muted">Európsky parlament uvádza tento subjekt ako vnútroštátnu stranu pri niektorých vyššie uvedených profiloch. Zdroj je pri konkrétnej osobe.</p>
        {/if}
        {#if party.mandates2023}
          <div class="mt-3 border-t border-line pt-3">
            <p class="text-sm font-bold"><span class="tabular-nums">{party.mandates2023.seats}</span> · Mandáty pridelené vo voľbách do NR SR v roku 2023</p>
            <p class="my-2 text-sm text-muted">Volebný názov: {party.mandates2023.ballotLabel}.</p>
            <SourceLink source={party.mandates2023.source} />
          </div>
        {/if}
        {#each data.coalitions as coalition (coalition.name)}
          <div class="mt-3 border-t border-line pt-3">
            <p class="text-sm font-bold"><span class="tabular-nums">{coalition.seats}</span> · Mandáty pridelené celej koalícii v roku 2023</p>
            <p class="my-2 text-sm text-muted">Volebný názov koalície: {coalition.name}. Mandáty neuvádzame ako mandáty jednotlivých partnerov.</p>
            <SourceLink source={coalition.source} />
          </div>
        {/each}
        {#if !data.inEP && !party.mandates2023 && !data.coalitions.length}
          <p class="mt-2 text-sm text-muted">Katalóg pre tento subjekt zatiaľ neuvádza údaje o zastúpení.</p>
        {/if}
        <p class="mt-3 text-xs leading-relaxed text-muted">Údaje z volieb 2023 nevyjadrujú aktuálne zloženie NR SR.</p>
      </section>
    </div>
  </div>
</div>
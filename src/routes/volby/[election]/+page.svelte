<script lang="ts">
  import { base } from '$app/paths';
  import { ArrowLeft, ArrowUpRight } from '@lucide/svelte';
  import { formatDate } from '$lib/catalog';
  import ElectionResults from '$lib/components/ElectionResults.svelte';
  import { electionIds, elections } from '$lib/elections';
  import index from '$lib/data/election-index.json';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const election = $derived(elections[data.id]);
  const summary = $derived(index[data.id]);
  const fmt = new Intl.NumberFormat('sk-SK');
</script>

<svelte:head>
  <title>{election.title} · Kandidáti | Kto je kto v politike</title>
  <meta name="description" content={`Zoznam zaregistrovaných kandidátov: ${election.title}. Vyhľadávanie podľa mena, nominácie a územia podľa dostupnosti.`} />
</svelte:head>

<div class="shell pt-7 sm:pt-10">
  <a class="inline-link inline-flex items-center gap-2 text-sm" href={`${base}/volby/`}><ArrowLeft size={16} aria-hidden="true" /> Všetky voľby</a>
  <nav class="mt-4 flex flex-wrap gap-2" aria-label="Výber volieb">
    {#each electionIds as id (id)}
      <a class="btn btn-sm {id === data.id ? 'btn-primary' : 'btn-outline'}" href={`${base}/volby/${id}/`} aria-current={id === data.id ? 'page' : undefined}>{elections[id].short}</a>
    {/each}
  </nav>
  <header class="mt-5 rounded-2xl bg-neutral px-6 py-7 text-neutral-content sm:px-9 sm:py-9">
    <p class="eyebrow text-[#f3c9a5]">Kandidátne zoznamy</p>
    <h1 class="page-title mt-3">{election.title}</h1>
    <p class="mt-4 text-sm text-[#e1e9e3]"><time datetime={election.date}>{formatDate(election.date)}</time> · {fmt.format(summary.count)} kandidatúr v katalógu</p>
  </header>
  <aside class="surface mt-5 p-4 text-sm leading-relaxed text-muted sm:px-5" aria-label="Pokrytie a zdroje volieb">
    <p>Záznamy sa vzťahujú na tieto voľby, nie na súčasné členstvo v strane ani na aktuálny mandát. Jedna osoba môže mať viac kandidatúr.</p>
    {#if 'results' in election}
      <p class="mt-1">Volebné poznámky preberáme z definitívnych výsledkov a oznámení o zmenách. „Zvolený“ označuje výsledok v deň volieb.</p>
    {:else}
      <p class="mt-1">Pri samosprávnych voľbách uvádzame zaregistrované kandidatúry podľa ministerských zoznamov. Neuvádzame výsledky ani neskoršie zmeny kandidatúr.</p>
    {/if}
    <div class="mt-2 flex flex-wrap gap-x-4 gap-y-2">
      <a class="inline-link" href={election.overview} rel="noreferrer">Ministerstvo vnútra SR <ArrowUpRight size={13} class="inline" aria-hidden="true" /></a>
      {#if 'lists' in election}<a class="inline-link" href={election.lists} rel="noreferrer">Kandidátne listiny <ArrowUpRight size={13} class="inline" aria-hidden="true" /></a>{/if}
      {#if 'results' in election}<a class="inline-link" href={election.results} rel="noreferrer">Definitívne výsledky <ArrowUpRight size={13} class="inline" aria-hidden="true" /></a>{/if}
      {#if 'changes' in election}<a class="inline-link" href={election.changes} rel="noreferrer">Zmeny kandidatúr (PDF) <ArrowUpRight size={13} class="inline" aria-hidden="true" /></a>{/if}
      <span>Kontrola zdrojov: <time datetime={summary.checked}>{formatDate(summary.checked)}</time></span>
    </div>
  </aside>
  {#key data.id}<ElectionResults id={data.id} {summary} />{/key}
</div>
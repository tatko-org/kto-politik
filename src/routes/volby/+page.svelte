<script lang="ts">
  import { base } from '$app/paths';
  import { ArrowRight, ArrowUpRight, Vote } from '@lucide/svelte';
  import { formatDate } from '$lib/catalog';
  import { electionIds, elections } from '$lib/elections';
  import index from '$lib/data/election-index.json';
  const counts = new Intl.NumberFormat('sk-SK');
</script>

<svelte:head>
  <title>Kandidáti podľa volieb | Kto je kto v politike</title>
  <meta name="description" content="Vyhľadávanie medzi kandidátmi volieb do NR SR, Európskeho parlamentu a samospráv. Nielen zvolení kandidáti." />
</svelte:head>

<div class="shell pt-9 sm:pt-14">
  <p class="eyebrow text-primary">Volebný adresár</p>
  <h1 class="page-title mt-3">Kandidáti podľa volieb</h1>
  <p class="mt-4 max-w-2xl leading-relaxed text-muted">Vyberte voľby a hľadajte v zverejnených kandidátnych zoznamoch, nielen medzi zvolenými. Kandidatúra nie je dokladom členstva v strane ani súčasného mandátu.</p>
  <ul class="mt-7 grid gap-3 md:grid-cols-2" aria-label="Dostupné voľby">
    {#each electionIds as id (id)}
      {@const election = elections[id]}
      <li class="surface min-w-0 overflow-hidden">
        <a class="flex h-full items-start gap-4 p-5 hover:bg-secondary/50 focus-visible:outline-offset-[-3px] sm:p-6" href={`${base}/volby/${id}/`}>
          <span class="label-icon"><Vote size={21} aria-hidden="true" /></span>
          <div class="flex-1">
            <h2 class="text-lg font-bold tracking-tight">{election.title}</h2>
            <p class="mt-1 text-sm text-muted"><time datetime={election.date}>{formatDate(election.date)}</time> · {counts.format(index[id].count)} kandidatúr</p>
          </div>
          <ArrowRight size={19} class="mt-1 shrink-0 text-primary" aria-hidden="true" />
        </a>
      </li>
    {/each}
  </ul>
  <p class="mt-6 text-sm text-muted">Hľadáte osoby, ktoré majú mandát teraz? <a class="inline-link" href={`${base}/parlament/`}>Zoznam poslancov NR SR <ArrowUpRight size={13} class="inline" aria-hidden="true" /></a></p>
</div>

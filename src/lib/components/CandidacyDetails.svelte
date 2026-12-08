<script lang="ts">
  import { base } from '$app/paths';
  import { ArrowUpRight } from '@lucide/svelte';
  import { formatDate } from '$lib/catalog';
  import { elections, outcomeLabels } from '$lib/elections';
  import { ballotPosition, candidacyLocation, type Candidacy } from '$lib/person-records';

  let { entries }: { entries: Candidacy[] } = $props();
</script>

<section class="surface p-5 sm:p-6" aria-labelledby="kandidatury">
  <h2 class="section-title" id="kandidatury">Volebné kandidatúry</h2>
  <p class="mt-2 text-sm text-muted">Kandidatúra nie je dokladom súčasného mandátu ani členstva v strane.</p>
  <ul class="mt-2 divide-y divide-line">
    {#each entries as entry (`${entry.id}:${entry.key}`)}
      <li class="grid gap-1.5 py-3 last:pb-0">
        <p class="text-sm font-semibold"><a class="inline-link" href={`${base}/volby/${entry.id}/`}>{elections[entry.id].title}</a></p>
        <p class="font-semibold">{entry.nomination}</p>
        <p class="text-sm text-muted">{ballotPosition(entry)}{#if entry.area} · {candidacyLocation(entry)}{/if}</p>
        {#if entry.outcome}<span class="badge badge-sm badge-secondary">{outcomeLabels[entry.outcome]}</span>{/if}
        <p class="text-sm"><a class="inline-link" href={entry.source.url} rel="noreferrer">{entry.source.label} <ArrowUpRight size={14} class="mb-0.5 inline" aria-hidden="true" /></a></p>
        <p class="text-xs text-muted">Kontrola zdroja: <time datetime={entry.checked}>{formatDate(entry.checked)}</time></p>
      </li>
    {/each}
  </ul>
</section>

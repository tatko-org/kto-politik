<script lang="ts">
  import { base } from '$app/paths';
  import { onMount } from 'svelte';
  import { ArrowLeft, ArrowUpRight } from '@lucide/svelte';
  import CandidacyDetails from '$lib/components/CandidacyDetails.svelte';
  import ProfileTools from '$lib/components/ProfileTools.svelte';
  import SourceLink from '$lib/components/SourceLink.svelte';
  import { buildPrompt, formatDate, formatPeriod, institutionLabels, normalizeSearch, personChecked, primaryRole, relationshipLabels, searchQuery } from '$lib/catalog';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const person = $derived(data.person);
  const checked = $derived(personChecked(person));
  const role = $derived(primaryRole(person));
  const query = $derived(searchQuery(person));
  let origin = $state('');
  onMount(() => { origin = window.location.origin; });
  const prompt = $derived(buildPrompt(person, origin ? new URL(`${base}/politici/${person.slug}/`, origin).href : undefined));
</script>

<svelte:head>
  <title>{person.name} | Kto je kto v politike</title>
  <meta name="description" content={`Funkcie a doložené politické väzby: ${person.name}. Zdroje a dátumy kontroly.`} />
</svelte:head>

<div class="shell pt-7 sm:pt-10">
  <a class="inline-link inline-flex items-center gap-2 text-sm" href={`${base}/politici/`}><ArrowLeft size={16} aria-hidden="true" /> Všetci politici a političky</a>
  <header class="mt-5 rounded-2xl bg-neutral px-6 py-7 text-neutral-content sm:px-9 sm:py-9">
    <p class="eyebrow text-[#f3c9a5]">Profil osoby</p>
    <h1 class="page-title mt-3">{person.name}</h1>
    <p class="mt-3 text-base text-[#e1e9e3] sm:text-lg">{role.title}</p>
    <p class="mt-4 text-sm text-[#e1e9e3]">Naposledy skontrolované: <time datetime={checked}>{formatDate(checked)}</time></p>
  </header>

  <div class="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
    <div class="grid gap-5">
      <section class="surface p-5 sm:p-6" aria-labelledby="funkcie">
        <h2 class="section-title" id="funkcie">Verejné funkcie</h2>
        <ul class="mt-2 divide-y divide-line">
          {#each person.roles as entry}
            {@const period = formatPeriod(entry.from, entry.until)}
            <li class="grid gap-1.5 py-3 last:pb-0">
              <p class="text-xs font-semibold text-primary">{institutionLabels[entry.institution]}{entry.until ? ' · Bývalá funkcia' : ''}</p>
              <p class="font-semibold">{entry.title}</p>
              {#if period}<p class="text-sm text-muted">{period}</p>{/if}
              <SourceLink source={entry.source} />
              {#if entry.institution === 'national-council' && data.officialMpUrl}
                <a class="inline-link w-fit text-sm" href={data.officialMpUrl} rel="noreferrer">Oficiálny profil NR SR <ArrowUpRight size={14} class="mb-0.5 inline" aria-hidden="true" /></a>
              {/if}
            </li>
          {/each}
        </ul>
      </section>

      <section class="surface p-5 sm:p-6" aria-labelledby="vazby">
        <h2 class="section-title" id="vazby">Doložené politické väzby</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted">Stranícke členstvo, kandidačná listina, vedenie strany a parlamentná skupina nie sú to isté.</p>
        {#if data.relationships.length}
          <ul class="mt-2 divide-y divide-line">
            {#each data.relationships as entry}
              {@const period = formatPeriod(entry.from, entry.until)}
              <li class="grid gap-1.5 py-3 last:pb-0">
                <p class="text-xs font-semibold text-primary">{relationshipLabels[entry.kind]}{entry.until ? ' · Bývalá väzba' : ''}</p>
                <p class="font-semibold">
                  {#if entry.party}
                    {#if normalizeSearch(entry.label) !== normalizeSearch(entry.party.name)}{entry.label}{' · '}{/if}
                    <a class="inline-link" href={`${base}/strany/${entry.party.slug}/`}>{entry.party.name}</a>
                  {:else}
                    {entry.label}
                  {/if}
                </p>
                {#if period}<p class="text-sm text-muted">{period}</p>{/if}
                <SourceLink source={entry.source} />
              </li>
            {/each}
          </ul>
        {:else}
          <p class="mt-3 rounded-lg bg-base-200 p-3 text-sm text-muted">Katalóg zatiaľ neuvádza doložené politické väzby. To neznamená, že je osoba nezávislá.</p>
        {/if}
      </section>

      {#if data.candidacies.length}<CandidacyDetails entries={data.candidacies} />{/if}
    </div>

    {#key person.slug}<ProfileTools {query} {prompt} />{/key}
  </div>
</div>
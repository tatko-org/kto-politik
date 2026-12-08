<script lang="ts">
  import { onMount } from 'svelte';
  import { ArrowLeft, ArrowUpRight, Search, Sparkles } from '@lucide/svelte';
  import CopyText from '$lib/components/CopyText.svelte';
  import SourceLink from '$lib/components/SourceLink.svelte';
  import { buildPrompt, formatDate, formatPeriod, googleUrl, institutionLabels, normalizeSearch, personChecked, primaryRole, relationshipLabels, searchQuery } from '$lib/catalog';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const person = $derived(data.person);
  const checked = $derived(personChecked(person));
  const role = $derived(primaryRole(person));
  const query = $derived(searchQuery(person));
  let origin = $state('');
  onMount(() => { origin = window.location.origin; });
  const prompt = $derived(buildPrompt(person, origin ? new URL(`/politici/${person.slug}/`, origin).href : undefined));
</script>

<svelte:head>
  <title>{person.name} | Kto je kto v politike</title>
  <meta name="description" content={`Funkcie a doložené politické väzby: ${person.name}. Zdroje a dátumy kontroly.`} />
</svelte:head>

<div class="shell pt-7 sm:pt-10">
  <a class="inline-link inline-flex items-center gap-2 text-sm" href="/politici/"><ArrowLeft size={16} aria-hidden="true" /> Všetci politici a političky</a>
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
                    <a class="inline-link" href={`/strany/${entry.party.slug}/`}>{entry.party.name}</a>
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
    </div>

    {#key person.slug}
      <aside class="grid gap-5" aria-label="Nástroje na ďalšie overovanie">
        <section class="surface p-5 sm:p-6" aria-labelledby="vyhladat">
          <span class="label-icon"><Search size={20} aria-hidden="true" /></span>
          <h2 class="mt-3 text-lg font-bold tracking-tight" id="vyhladat">Vyhľadať na webe</h2>
          <p class="mt-2 text-sm leading-relaxed text-muted">Odkaz žiada o menej personalizované výsledky. Neotvorí súkromné okno ani nezaručuje vyhľadávanie bez histórie.</p>
          <a class="btn btn-primary btn-sm mt-4" href={googleUrl(query)} rel="noreferrer">Hľadať na Googli <ArrowUpRight size={16} aria-hidden="true" /></a>
          <div class="mt-3"><CopyText text={query} label="Kopírovať dopyt" preview="Zobraziť dopyt pre súkromné okno" rows={2} /></div>
        </section>
        <section class="surface p-5 sm:p-6" aria-labelledby="ai">
          <span class="label-icon"><Sparkles size={20} aria-hidden="true" /></span>
          <h2 class="mt-3 text-lg font-bold tracking-tight" id="ai">Zadanie pre AI zhrnutie</h2>
          <p class="mt-2 text-sm leading-relaxed text-muted">Vložte zadanie do chatbota podľa vlastného výberu. Zhrnutie si overte v pôvodných zdrojoch; katalóg ho negeneruje.</p>
          <div class="mt-4"><CopyText text={prompt} label="Kopírovať zadanie" preview="Zobraziť celé zadanie" rows={7} /></div>
        </section>
      </aside>
    {/key}
  </div>
</div>
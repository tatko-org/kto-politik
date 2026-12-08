<script lang="ts">
  import { base } from '$app/paths';
  import DirectoryFilters from '$lib/components/DirectoryFilters.svelte';
  import CatalogPersonRow from '$lib/components/CatalogPersonRow.svelte';
  import { institutionLabels, matchesSearch, parties, partyById } from '$lib/catalog';
  import { directoryPeople as people } from '$lib/person-records';

  let query = $state('');
  let institution = $state('');
  let party = $state('');
  const institutionSelect = { label: 'Verejná funkcia', parameter: 'funkcia', options: [
    { value: '', label: 'Všetky funkcie' },
    ...Object.entries(institutionLabels).filter(([value]) => people.some((p) => p.roles.some((r) => r.institution === value && !r.until))).map(([value, label]) => ({ value, label }))
  ] };
  const partySelect = { label: 'Doložená väzba na subjekt', parameter: 'strana', options: [
    { value: '', label: 'Všetky subjekty' },
    ...parties.filter((item) => people.some((p) => p.relationships.some((r) => r.partyId === item.id && !r.until)))
      .map((item) => ({ value: item.slug, label: item.name })),
    ...(people.some((p) => p.relationships.some((r) => r.kind === 'independent' && !r.until)) ? [{ value: 'nezavisli', label: 'Doložená nezávislosť' }] : [])
  ] };
  const filtered = $derived(people.filter((item) =>
    matchesSearch(query, item.name, ...item.roles.map((role) => role.title), ...item.relationships.map((entry) => entry.label)) &&
    (!institution || item.roles.some((role) => role.institution === institution && !role.until)) &&
    (!party || item.relationships.some((r) => !r.until && (party === 'nezavisli' ? r.kind === 'independent' : !!r.partyId && partyById.get(r.partyId)?.slug === party)))
  ));
</script>

<svelte:head>
  <title>Politici a političky | Kto je kto v politike</title>
  <meta name="description" content="Vyhľadajte verejne činné osoby podľa mena, funkcie a doloženej straníckej väzby." />
</svelte:head>

<div class="shell pt-9 sm:pt-14">
  <p class="eyebrow text-primary">Adresár osôb</p>
  <h1 class="page-title mt-3">Politici a političky</h1>
  <p class="mt-4 max-w-2xl leading-relaxed text-muted">Poslanci NR SR a EP, členovia vlády a doložení predstavitelia politických subjektov. <a class="inline-link" href={`${base}/metodika/`}>Rozsah katalógu</a></p>
  <div class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
    <a class="inline-link" href={`${base}/volby/`}>Hľadať kandidátov podľa volieb</a>
    <a class="inline-link" href={`${base}/parlament/`}>Zobraziť poslancov NR SR</a>
  </div>

  <div class="mt-7 sm:mt-9"><DirectoryFilters bind:query bind:first={institution} bind:second={party} placeholder="Meno, funkcia alebo zaradenie" firstSelect={institutionSelect} secondSelect={partySelect} /></div>
  <p class="mt-5 mb-3 text-sm text-muted" aria-live="polite">Počet osôb: <strong class="text-base-content">{filtered.length}</strong> z {people.length} · zoradené podľa priezviska</p>
  {#if filtered.length}
    <ul class="surface divide-y divide-line" aria-label="Politici a političky">
      {#each filtered as person (person.slug)}
        <CatalogPersonRow {person} />
      {/each}
    </ul>
  {:else}
    <p class="surface p-6 text-muted">Žiadna osoba nezodpovedá vyhľadávaniu. Skúste iný výraz alebo zrušte filtre.</p>
  {/if}
</div>
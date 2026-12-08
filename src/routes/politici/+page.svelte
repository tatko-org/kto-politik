<script lang="ts">
  import DirectoryFilters from '$lib/components/DirectoryFilters.svelte';
  import PersonRow from '$lib/components/PersonRow.svelte';
  import { institutionLabels, matchesSearch, parties, partyById, people } from '$lib/catalog';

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
    matchesSearch(query, item.name, ...item.roles.map((role) => role.title)) &&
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
  <p class="mt-4 max-w-2xl leading-relaxed text-muted">Poslanci Európskeho parlamentu za Slovensko, členovia vlády a doložení predstavitelia politických subjektov. <a class="inline-link" href="/metodika/">Rozsah profilov</a></p>
  <div class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
    <a class="inline-link" href="/volby/">Hľadať kandidátov podľa volieb</a>
    <a class="inline-link" href="/parlament/">Zobraziť poslancov NR SR</a>
  </div>

  <div class="mt-7 sm:mt-9"><DirectoryFilters bind:query bind:first={institution} bind:second={party} placeholder="Meno alebo funkcia" firstSelect={institutionSelect} secondSelect={partySelect} /></div>
  <p class="mt-5 mb-3 text-sm text-muted" aria-live="polite">Počet profilov: <strong class="text-base-content">{filtered.length}</strong> z {people.length} · zoradené podľa priezviska</p>
  {#if filtered.length}
    <ul class="grid gap-3 md:grid-cols-2" aria-label="Profily politikov a političiek">
      {#each filtered as person (person.slug)}
        <li class="surface min-w-0 overflow-hidden"><PersonRow {person} /></li>
      {/each}
    </ul>
  {:else}
    <p class="surface p-6 text-muted">Žiadny profil nezodpovedá vyhľadávaniu. Skúste iný výraz alebo zrušte filtre.</p>
  {/if}
</div>
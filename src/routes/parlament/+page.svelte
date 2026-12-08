<script lang="ts">
  import { ArrowUpRight, Landmark } from '@lucide/svelte';
  import DirectoryFilters from '$lib/components/DirectoryFilters.svelte';
  import { formatDate, matchesSearch, sources } from '$lib/catalog';
  import { officialMpProfile } from '$lib/elections';
  import roster from '$lib/data/parliament.json';

  let query = $state('');
  let group = $state('');
  const groups = [...new Set(roster.members.map((member) => member.group))].sort((a, b) => a.localeCompare(b, 'sk'));
  const groupSelect = { label: 'Klub alebo zaradenie', parameter: 'klub', options: [
    { value: '', label: 'Všetci poslanci a poslankyne' },
    ...groups.map((label) => ({ value: label, label }))
  ] };
  const filtered = $derived(roster.members.filter((member) =>
    matchesSearch(query, member.first, member.last, member.group) && (!group || member.group === group)
  ));
</script>

<svelte:head>
  <title>Poslanci Národnej rady SR | Kto je kto v politike</title>
  <meta name="description" content="Prehľad poslancov a poslankýň Národnej rady SR s vyhľadávaním a odkazmi na oficiálne profily." />
</svelte:head>

<div class="shell pt-9 sm:pt-14">
  <p class="eyebrow text-primary">Národná rada Slovenskej republiky</p>
  <h1 class="page-title mt-3">Poslanci a poslankyne NR SR</h1>
  <p class="mt-4 max-w-3xl leading-relaxed text-muted">Prehľad {roster.members.length} osôb s aktívnym mandátom podľa nezávislého zdroja, skontrolovaný <time datetime={roster.checked}>{formatDate(roster.checked)}</time>. Nejde o zoznam osôb zvolených v roku 2023 ani o živý prenos údajov z NR SR.</p>
  <div class="surface mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-2 p-4 text-sm text-muted sm:px-5">
    <a class="inline-link" href={roster.source} rel="noreferrer">Zdroj prehľadu: ParlamentSR.sk <ArrowUpRight size={13} class="inline" aria-hidden="true" /></a>
    <a class="inline-link" href={sources.nationalCouncil} rel="noreferrer">Oficiálny zoznam NR SR <ArrowUpRight size={13} class="inline" aria-hidden="true" /></a>
    <a class="inline-link" href="/volby/nrsr-2023/">Kandidáti volieb 2023</a>
  </div>
  <div class="mt-6"><DirectoryFilters bind:query bind:first={group} placeholder="Meno, priezvisko alebo klub" firstSelect={groupSelect} /></div>
  <p class="mt-5 mb-3 text-sm text-muted" aria-live="polite">Počet osôb: <strong class="text-base-content">{filtered.length}</strong> z {roster.members.length} · zoradené podľa priezviska</p>
  {#if filtered.length}
    <ul class="grid gap-3 md:grid-cols-2 lg:grid-cols-3" aria-label="Poslanci a poslankyne NR SR">
      {#each filtered as member (member.id)}
        <li class="surface min-w-0 overflow-hidden">
          <a class="group flex h-full items-start gap-3 p-4 hover:bg-secondary/50 focus-visible:outline-offset-[-3px]" href={officialMpProfile(member.id)} rel="noreferrer">
            <span class="label-icon"><Landmark size={17} aria-hidden="true" /></span>
            <div class="min-w-0 flex-1">
              <p class="font-bold group-hover:text-primary">{member.first} {member.last}</p>
              <p class="mt-0.5 text-sm text-muted">{member.group}</p>
            </div>
            <ArrowUpRight size={17} class="mt-1 shrink-0 text-primary" aria-hidden="true" />
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="surface p-5 text-muted">Žiadny poslanec ani poslankyňa nezodpovedá vyhľadávaniu.</p>
  {/if}
  <p class="mt-4 text-sm text-muted">Zaradenie v parlamente podľa zdroja nie je dokladom členstva v politickej strane.</p>
</div>
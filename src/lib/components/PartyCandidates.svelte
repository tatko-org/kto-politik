<script lang="ts">
  import { base } from '$app/paths';
  import { buildSourcePrompt, formatDate, matchesSearch } from '$lib/catalog';
  import { elections, outcomeLabels, type ElectionId } from '$lib/elections';
  import { ballotPosition, type Candidacy } from '$lib/person-records';
  import PersonRow from './PersonRow.svelte';

  type List = {
    id: ElectionId; nomination: string; joint: boolean; checked: string;
    source: { label: string; url: string }; candidates: (Candidacy & { href: string })[];
  };
  let { lists }: { lists: List[] } = $props();
  let selected = $state(0);
  let query = $state('');
  let page = $state(1);
  const size = 30;
  const list = $derived(lists[selected]);
  const filtered = $derived(list?.candidates.filter((entry) => matchesSearch(query, entry.name)) ?? []);
  const pages = $derived(Math.max(1, Math.ceil(filtered.length / size)));
  const currentPage = $derived(Math.min(page, pages));
  const visible = $derived(filtered.slice((currentPage - 1) * size, currentPage * size));
  $effect(() => { selected; query; page = 1; });
</script>

<section class="mt-5 min-w-0" aria-labelledby="kandidati-strany">
  <div class="surface p-5 sm:p-6">
    <h2 class="section-title" id="kandidati-strany">Kandidáti vo voľbách</h2>
    <p class="mt-2 text-sm leading-relaxed text-muted">Zverejnené kandidátne listiny pre NR SR 2023 a EP 2024 vrátane nezvolených kandidátov a evidovaných späťvzatí. Kandidatúra nie je dokladom členstva v strane ani súčasného mandátu. Pri spoločnej listine uvádzame všetkých jej kandidátov, nie členov jednotlivých strán.</p>
    {#if list}
      <label class="mt-4 grid gap-1.5 text-sm font-bold">
        Voľby
        <select class="select w-full" bind:value={selected}>
          {#each lists as option, i}
            <option value={i}>{elections[option.id].short} · {option.candidates.length} kandidatúr</option>
          {/each}
        </select>
      </label>
      <p class="mt-3 text-sm font-bold">{list.joint ? 'Spoločná kandidátna listina' : 'Kandidátna listina'}: {list.nomination}</p>
      <p class="mt-2 text-xs text-muted"><a class="inline-link" href={list.source.url} rel="noreferrer">Oficiálna kandidátna listina (PDF)</a> · Kontrola: {formatDate(list.checked)}</p>
      <label class="mt-4 grid gap-1.5 text-sm font-bold">
        Hľadať kandidáta podľa mena
        <input class="input w-full" type="search" bind:value={query} placeholder="Meno alebo priezvisko" />
      </label>
    {:else}
      <p class="mt-4 text-sm text-muted">Pre tento subjekt zatiaľ nemáme priradenú kandidátnu listinu v týchto voľbách. Neznamená to, že nemá členov alebo nikdy nekandidoval.</p>
    {/if}
    <p class="mt-3 text-xs text-muted">Samosprávne kandidatúry zatiaľ nepriraďujeme k stranám. <a class="inline-link" href={`${base}/volby/`}>Všetky dostupné voľby</a></p>
  </div>
  {#if list}
    <noscript><p class="mt-3 text-sm text-muted">Vyhľadávanie, výber volieb a stránkovanie vyžadujú JavaScript. Tu je prvá strana prvého zoznamu; celý zoznam je v oficiálnom PDF vyššie.</p></noscript>
    <p class="my-3 text-sm text-muted" aria-live="polite">Počet kandidatúr: {filtered.length} z {list.candidates.length}</p>
    <ul class="surface divide-y divide-line" aria-label="Kandidáti na volebnej listine">
      {#each visible as entry (entry.key)}
        <PersonRow name={entry.name} href={base + entry.href} subtitle={ballotPosition(entry)} description={list.nomination}
          badge={entry.outcome ? outcomeLabels[entry.outcome] : undefined}
          query={`"${entry.name}" ${elections[list.id].short} ${list.nomination}`}
          makePrompt={(url) => buildSourcePrompt(entry.name, `${elections[list.id].short} · ${list.nomination}`, [entry.source.url], url)} />
      {/each}
    </ul>
    {#if !filtered.length}<p class="surface p-5 text-sm text-muted">Žiadny kandidát nezodpovedá vyhľadávaniu.</p>{/if}
    {#if pages > 1}
      <nav class="mt-3 flex flex-wrap items-center justify-between gap-2" aria-label="Stránkovanie kandidátov strany">
        <button class="btn btn-outline btn-sm" disabled={currentPage <= 1} onclick={() => page = currentPage - 1}>Predchádzajúca</button>
        <span class="text-sm text-muted" aria-live="polite">Strana {currentPage} z {pages}</span>
        <button class="btn btn-outline btn-sm" disabled={currentPage >= pages} onclick={() => page = currentPage + 1}>Ďalšia</button>
      </nav>
    {/if}
  {/if}
</section>

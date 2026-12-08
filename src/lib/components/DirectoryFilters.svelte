<script lang="ts">
  import { afterNavigate, replaceState } from '$app/navigation';
  import { Search, X } from '@lucide/svelte';

  type Option = { value: string; label: string };
  type Select = { label: string; options: Option[]; parameter: string };
  let { query = $bindable(''), first = $bindable(''), second = $bindable(''), placeholder, firstSelect, secondSelect }: {
    query?: string; first?: string; second?: string; placeholder: string; firstSelect: Select; secondSelect?: Select;
  } = $props();
  let active = $state(false);
  let input: HTMLInputElement;

  afterNavigate(({ to }) => {
    if (!to) return;
    const params = to.url.searchParams;
    query = params.get('q') ?? '';
    const value = (select: Select) => select.options.find((item) => item.value === params.get(select.parameter))?.value ?? '';
    first = value(firstSelect);
    second = secondSelect ? value(secondSelect) : '';
    active = true;
  });

  function sync() {
    const url = new URL(window.location.href);
    const settings = { q: query.trim(), [firstSelect.parameter]: first, ...(secondSelect ? { [secondSelect.parameter]: second } : {}) };
    for (const [parameter, value] of Object.entries(settings)) {
      if (value) url.searchParams.set(parameter, value);
      else url.searchParams.delete(parameter);
    }
    if (url.href !== location.href) replaceState(url, {});
  }
</script>

{#snippet selectFilter(config: Select, selected: string, change: (value: string) => void)}
  <label class="grid min-w-0 flex-[1_1_10rem] content-start gap-1.5 sm:max-w-72">
    <span class="text-xs font-bold">{config.label}</span>
    <select name={config.parameter} class="select w-full min-w-0" value={selected} onchange={(e) => { change(e.currentTarget.value); sync(); }}>
      {#each config.options as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </select>
  </label>
{/snippet}

<form class="surface flex flex-wrap items-end gap-3 p-4" role="search" hidden={!active}
  onsubmit={(e) => { e.preventDefault(); sync(); }}>
  <label class="grid flex-[1_1_15rem] gap-1.5">
    <span class="text-xs font-bold">Vyhľadávanie</span>
    <span class="input w-full min-w-0"><Search size={16} aria-hidden="true" class="text-muted" />
      <input type="search" name="q" value={query} bind:this={input} oninput={(e) => { query = e.currentTarget.value; sync(); }} {placeholder} />
    </span>
  </label>
  {@render selectFilter(firstSelect, first, (value) => { first = value; })}
  {#if secondSelect}{@render selectFilter(secondSelect, second, (value) => { second = value; })}{/if}
  {#if query || first || second}
    <button class="btn btn-ghost" type="button" onclick={() => { query = ''; first = ''; second = ''; sync(); input.focus(); }}><X size={15} aria-hidden="true" /> Zrušiť filtre</button>
  {/if}
</form>
<noscript><p class="text-sm text-muted">Filtrovanie vyžaduje JavaScript. Nižšie je celý zoznam.</p></noscript>

<style>
  form[hidden] { display: none; }
</style>
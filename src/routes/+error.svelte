<script lang="ts">
  import { base } from '$app/paths';
  import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} | Kto je kto v politike</title></svelte:head>

<div class="shell pt-10 sm:pt-14">
  <p class="eyebrow text-primary">Chyba {page.status}</p>
  <h1 class="page-title mt-3">{page.status === 404 ? 'Stránka sa nenašla' : 'Stránku sa nepodarilo načítať'}</h1>
  <p class="mt-4 text-muted">Pokračujte na úvodnú stránku alebo vyhľadajte iný záznam v katalógu.</p>
  <a class="btn btn-primary mt-6" href={`${base}/`}>Späť na úvod</a>
</div>

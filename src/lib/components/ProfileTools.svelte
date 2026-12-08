<script lang="ts">
  import { ArrowUpRight, Search, Sparkles } from '@lucide/svelte';
  import { googleUrl } from '$lib/catalog';
  import CopyText from './CopyText.svelte';

  let { query, prompt }: { query: string; prompt: string } = $props();
</script>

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

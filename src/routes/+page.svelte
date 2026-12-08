<script lang="ts">
  import { base } from '$app/paths';
  import { ArrowRight, BookOpenText, Building2, FileCheck, Landmark, Search, UsersRound, Vote } from '@lucide/svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const formatCount = new Intl.NumberFormat('sk-SK');
  const stats = $derived([
    { href: '/strany/', icon: Building2, count: data.partyCount, label: 'strán a hnutí' },
    { href: '/volby/', icon: Vote, count: data.candidacyCount, label: 'kandidatúr vo voľbách' },
    { href: '/parlament/', icon: Landmark, count: data.mpCount, label: 'poslancov NR SR' }
  ]);
</script>

<svelte:head>
  <title>Kto je kto v politike | Verejný katalóg slovenskej politiky</title>
  <meta name="description" content="Vyhľadajte slovenské politické strany, hnutia a verejne činné osoby. Funkcie, súvislosti a odkazy na oficiálne zdroje." />
</svelte:head>

<div class="shell pt-7 sm:pt-12">
  <section class="hero-panel isolate relative grid overflow-hidden rounded-[1.25rem] bg-neutral px-6 py-10 text-neutral-content sm:px-12 sm:py-14 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-10">
    <div class="hero-grid absolute inset-0 -z-10" aria-hidden="true"></div>
    <div class="max-w-[38rem]">
      <p class="eyebrow flex items-center gap-2.5 text-[#f3c9a5]"><span class="size-1.5 rounded-full bg-[#f3c9a5]"></span> Verejný katalóg · Slovensko</p>
      <h1 class="mt-5 text-[clamp(2.55rem,6.6vw,5.25rem)] leading-[0.99] font-[780] tracking-[-0.06em]">Kto je kto<br />v politike<span class="text-[#f3c9a5]">?</span></h1>
      <p class="mt-5 max-w-[32rem] text-base leading-relaxed text-[#e1e9e3] sm:mt-6 sm:text-lg">Slovenské politické strany, volebné kandidatúry a prehľad mandátov v Národnej rade. Pri záznamoch nájdete odkazy na zdroje.</p>
      <form class="mt-7 flex flex-wrap gap-2 sm:mt-8" method="get" action={`${base}/politici/`}>
        <label class="input min-w-0 flex-[1_1_13rem] bg-base-100 text-base-content sm:max-w-80">
          <Search size={17} aria-hidden="true" class="text-muted" />
          <span class="sr-only">Meno v adresári osôb</span>
          <input type="search" name="q" placeholder="Meno v adresári osôb" />
        </label>
        <button class="btn btn-accent" type="submit">Hľadať osobu <ArrowRight size={17} aria-hidden="true" /></button>
      </form>
      <a class="mt-3 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#f3c9a5] underline underline-offset-4" href={`${base}/volby/`}>Hľadať kandidátov podľa volieb <ArrowRight size={15} aria-hidden="true" /></a>
    </div>
    <ul class="mt-8 grid w-full max-w-lg grid-cols-1 gap-3 min-[520px]:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 lg:mt-0 lg:justify-self-end" aria-label="Rozsah katalógu">
      {#each stats as { href, icon: Icon, count, label } (href)}
        <li class="min-w-0">
          <a href={base + href} class="flex h-full flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-white/20 bg-white/7 p-3 backdrop-blur-sm transition hover:border-[#f3c9a5] hover:bg-white/12 focus-visible:outline-[#f3c9a5] min-[520px]:block lg:flex xl:block">
            <Icon size={20} class="text-[#f3c9a5] min-[520px]:mb-3 lg:mb-0 xl:mb-3" aria-hidden="true" />
            <p class="text-2xl font-bold tracking-tight tabular-nums">{formatCount.format(count)}</p>
            <p class="text-sm text-[#e1e9e3] min-[520px]:mt-1 lg:mt-0 xl:mt-1">{label}</p>
          </a>
        </li>
      {/each}
    </ul>
  </section>

  <section class="mt-9 sm:mt-13" aria-labelledby="adresar">
    <p class="eyebrow text-primary">Adresár</p>
    <h2 class="section-title mt-2" id="adresar">Prehľadajte katalóg</h2>
    <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <a class="surface group flex flex-col gap-3 p-5 transition hover:border-primary sm:p-6" href={`${base}/strany/`}>
        <div class="flex items-center justify-between"><span class="label-icon"><Building2 size={21} aria-hidden="true" /></span><ArrowRight size={19} class="text-primary" aria-hidden="true" /></div>
        <h3 class="text-xl font-bold tracking-tight">Strany a hnutia</h3>
        <p class="text-sm leading-relaxed text-muted">Aktívne subjekty z registra, doložené osoby a historické volebné výsledky.</p>
      </a>
      <a class="surface group flex flex-col gap-3 p-5 transition hover:border-primary sm:p-6" href={`${base}/politici/`}>
        <div class="flex items-center justify-between"><span class="label-icon"><UsersRound size={21} aria-hidden="true" /></span><ArrowRight size={19} class="text-primary" aria-hidden="true" /></div>
        <h3 class="text-xl font-bold tracking-tight">Politici a političky</h3>
        <p class="text-sm leading-relaxed text-muted">Verejné funkcie, doložené stranícke väzby a odkazy na pôvodné zdroje.</p>
      </a>
      <a class="surface group flex flex-col gap-3 p-5 transition hover:border-primary sm:p-6" href={`${base}/volby/`}>
        <div class="flex items-center justify-between"><span class="label-icon"><Vote size={21} aria-hidden="true" /></span><ArrowRight size={19} class="text-primary" aria-hidden="true" /></div>
        <h3 class="text-xl font-bold tracking-tight">Kandidáti podľa volieb</h3>
        <p class="text-sm leading-relaxed text-muted">Vyhľadávanie v kandidátnych zoznamoch vrátane osôb, ktoré neboli zvolené.</p>
      </a>
      <a class="surface group flex flex-col gap-3 p-5 transition hover:border-primary sm:p-6" href={`${base}/parlament/`}>
        <div class="flex items-center justify-between"><span class="label-icon"><Landmark size={21} aria-hidden="true" /></span><ArrowRight size={19} class="text-primary" aria-hidden="true" /></div>
        <h3 class="text-xl font-bold tracking-tight">Poslanci NR SR</h3>
        <p class="text-sm leading-relaxed text-muted">Aktuálny prehľad mandátov v Národnej rade s dátumom kontroly a odkazmi na oficiálne profily.</p>
      </a>
      <a class="surface group flex flex-col gap-3 p-5 transition hover:border-primary sm:p-6" href={`${base}/metodika/`}>
        <div class="flex items-center justify-between"><span class="label-icon"><BookOpenText size={21} aria-hidden="true" /></span><ArrowRight size={19} class="text-primary" aria-hidden="true" /></div>
        <h3 class="text-xl font-bold tracking-tight">Metodika</h3>
        <p class="text-sm leading-relaxed text-muted">Koho uvádzame, odkiaľ čerpáme a ktoré údaje zatiaľ chýbajú.</p>
      </a>
    </div>
  </section>

  <aside class="mt-7 flex items-start gap-3 rounded-xl bg-warm px-4 py-4 sm:px-5" aria-label="Rozsah pokrytia">
    <FileCheck size={20} class="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
    <p class="text-sm leading-relaxed">Počet kandidatúr nie je počet jedinečných osôb: tá istá osoba môže kandidovať viackrát. Kandidatúra nie je dokladom členstva v strane ani súčasného mandátu. <a class="inline-link" href={`${base}/metodika/`}>Čo katalóg pokrýva</a></p>
  </aside>
</div>

<style>
  .hero-grid {
    background: radial-gradient(ellipse at 87% 45%, #335d534d, transparent 63%),
      repeating-linear-gradient(90deg, transparent 0 47px, #d2e7db12 47px 48px),
      repeating-linear-gradient(0deg, transparent 0 47px, #d2e7db12 47px 48px);
    mask-image: linear-gradient(90deg, transparent 8%, #000 78%);
  }
</style>
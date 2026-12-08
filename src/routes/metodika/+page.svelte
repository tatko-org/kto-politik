<script lang="ts">
  import { base } from '$app/paths';
  import { ArrowUpRight, BookOpenText, FileCheck, Info } from '@lucide/svelte';
  import CopyText from '$lib/components/CopyText.svelte';
  import { sources } from '$lib/catalog';
  import roster from '$lib/data/parliament.json';
  import { elections } from '$lib/elections';

  const primarySources = [
    { name: 'Ministerstvo vnútra SR · Register politických strán a hnutí', url: sources.registry, use: 'Právny stav a názov subjektu, dátum registrácie, doložené funkcie predsedov a predsedníčok. Na zopakovanie výberu zvoľte „Hľadať podľa stavu“ a „Aktívne“.' },
    { name: 'Úrad vlády SR · Členovia vlády', url: sources.government, use: 'Funkcie v zložení vlády podľa zverejneného zoznamu. Nevyvodzujeme z nich stranícke členstvo.' },
    { name: 'Európsky parlament · Zoznam poslancov (dátový výstup)', url: sources.europeanParliament, use: 'Profily poslancov za Slovensko, vnútroštátna strana a politická skupina podľa EP. Tieto dve položky uvádzame oddelene.' },
    { name: 'Štatistický úrad SR · Voľby do NR SR v roku 2023', url: sources.election, use: 'Historický počet pridelených mandátov. Koaličné mandáty nepripisujeme jednotlivým stranám.' },
    { name: 'Ministerstvo vnútra SR · Kandidačné listiny NR SR 2023', url: elections['nrsr-2023'].overview, use: 'Hlasovacie lístky a zmeny kandidatúr; mená a volebné poznámky dopĺňame z definitívnych výsledkov Štatistického úradu SR.' },
    { name: 'Ministerstvo vnútra SR · Kandidáti EP 2024', url: elections['ep-2024'].overview, use: 'Registrované kandidátne listiny a zmeny. Zoznam zahŕňa aj kandidátov listiny, ktorú subjekt následne vzal späť.' },
    { name: 'Ministerstvo vnútra SR · Samosprávne voľby 2026', url: elections['vuc-2026'].overview, use: 'Štyri celoslovenské zoznamy registrovaných kandidatúr: predsedovia krajov, krajskí poslanci, starostovia a primátori, obecní a mestskí poslanci.' }
  ];
  const correctionTemplate = 'Odkaz na záznam:\nÚdaj, ktorý treba opraviť:\nNavrhovaná oprava:\nOdkaz na verejný zdroj a dátum:';
  const configured = import.meta.env.VITE_CORRECTIONS_URL?.trim();
  const contact = configured && /^(?:https:\/\/[^\s]+|mailto:[^\s]+)$/i.test(configured) ? configured : undefined;
</script>

<svelte:head>
  <title>Metodika a zdroje | Kto je kto v politike</title>
  <meta name="description" content="Rozsah katalógu, pravidlá pre zverejňovanie záznamov, oficiálne zdroje a postup pri opravách." />
</svelte:head>

<div class="shell pt-9 sm:pt-14">
  <p class="eyebrow text-primary">O katalógu</p>
  <h1 class="page-title mt-3">Metodika a zdroje</h1>
  <p class="mt-4 max-w-2xl leading-relaxed text-muted">Cieľom je zobrazovať overiteľné údaje podľa rovnakých pravidiel pre všetkých. Katalóg nehodnotí ani neodporúča osoby alebo strany.</p>

  <div class="mt-7 grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
    <div class="grid gap-5">
      <section class="surface p-5 sm:p-6" aria-labelledby="pokrytie">
        <h2 class="section-title" id="pokrytie">Čo katalóg pokrýva</h2>
        <ul class="mt-3 list-disc space-y-3 pl-5 text-sm leading-relaxed text-muted">
          <li><strong class="text-base-content">Strany a hnutia:</strong> všetky položky z výsledku vyhľadávania v registri so stavom „Aktívne“ k uvedenému dátumu kontroly. Právny stav nie je údaj o parlamentnom zastúpení.</li>
          <li><strong class="text-base-content">Osoby:</strong> poslanci EP za Slovensko, členovia vlády uvedení v oficiálnom zozname a predsedovia či predsedníčky s doloženým zápisom v registri. Nezverejňujeme súkromné kontaktné údaje ani adresy.</li>
          <li><strong class="text-base-content">Kandidatúry:</strong> v <a class="inline-link" href={`${base}/volby/`}>samostatnom adresári</a> uvádzame zaregistrované kandidatúry vrátane nezvolených osôb. Pri voľbách do NR SR 2023 a EP 2024 uvádzame dostupné volebné poznámky. Pri samosprávnych voľbách 2026 ide o registráciu, nie o výsledky. Overené prepojenia zobrazujeme v spoločnom profile. Rovnaké mená automaticky nespájame do jedného profilu.</li>
          <li><strong class="text-base-content">Národná rada SR:</strong> <a class="inline-link" href={`${base}/parlament/`}>samostatný zoznam mandátov</a> vychádza z nezávislého prehľadu <a class="inline-link" href={roster.source} rel="noreferrer">ParlamentSR.sk</a>. Pri záznamoch odkazujeme na oficiálne profily NR SR. Zaradenie v parlamente nie je dokladom členstva v strane. Oficiálny súhrnný zoznam sa pri kontrole nepodarilo priamo načítať. Historické volebné výsledky nepoužívame ako aktuálny stav.</li>
          <li><strong class="text-base-content">Čo chýba:</strong> úplné zoznamy členov strán a úplný prehľad osôb, ktoré v súčasnosti zastávajú krajské alebo obecné funkcie. Chýbajúca väzba na stranu neznamená nezávislosť.</li>
          <li><strong class="text-base-content">Aktuálnosť:</strong> záznamy sa nekontrolujú v reálnom čase. Dátum pri zdroji je dátum kontroly, nie nevyhnutne dátum aktualizácie pôvodného zdroja alebo začiatku funkcie.</li>
        </ul>
      </section>

      <section class="surface p-5 sm:p-6" aria-labelledby="zdroje">
        <div class="flex items-center gap-3"><span class="label-icon"><BookOpenText size={20} aria-hidden="true" /></span><h2 class="section-title" id="zdroje">Primárne zdroje</h2></div>
        <ul class="mt-3 divide-y divide-line">
          {#each primarySources as source (source.url)}
            <li class="py-3 last:pb-0">
              <a class="inline-link text-sm" href={source.url} rel="noreferrer">{source.name} <ArrowUpRight size={14} class="mb-0.5 inline" aria-hidden="true" /></a>
              <p class="mt-1 text-sm leading-relaxed text-muted">{source.use}</p>
            </li>
          {/each}
        </ul>
      </section>
    </div>

    <div class="grid gap-5">
      <section class="surface p-5 sm:p-6" aria-labelledby="pravidla">
        <span class="label-icon"><Info size={20} aria-hidden="true" /></span>
        <h2 class="mt-3 text-lg font-bold tracking-tight" id="pravidla">Ako čítať záznam</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted">Členstvo, kandidatúra, verejná funkcia a politická skupina sú odlišné údaje. Pri nejasnom alebo rozpornom zdroji údaj nevyvodzujeme. Externé vyhľadávanie a AI zadanie sú pomôcky, nie zdroje katalógu.</p>
      </section>

      <section class="surface scroll-mt-6 p-5 sm:p-6" aria-labelledby="opravy">
        <span class="label-icon"><FileCheck size={20} aria-hidden="true" /></span>
        <h2 class="mt-3 text-lg font-bold tracking-tight" id="opravy">Návrh opravy</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted">Uveďte odkaz na profil, navrhovanú zmenu a verejný zdroj, podľa ktorého sa dá overiť.</p>
        {#if contact}
          <a class="btn btn-primary btn-sm mt-4" href={contact} rel="noreferrer">Otvoriť kontakt na správcu <ArrowUpRight size={16} aria-hidden="true" /></a>
        {:else}
          <p class="mt-2 text-sm leading-relaxed text-muted">Táto verzia nemá nastavený kontakt na správcu. Šablónu si môžete pripraviť; stránka ju nikam neodosiela.</p>
        {/if}
        <div class="mt-4"><CopyText text={correctionTemplate} label="Kopírovať šablónu" preview="Zobraziť šablónu" /></div>
      </section>
    </div>
  </div>
</div>
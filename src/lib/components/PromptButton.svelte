<script lang="ts">
  import { Sparkles } from '@lucide/svelte';
  import { tick } from 'svelte';
  import CopyText from './CopyText.svelte';

  let { name, href, makePrompt }: { name: string; href: string; makePrompt: (url: string) => string } = $props();
  let dialog = $state<HTMLDialogElement>();
  let prompt = $state('');
  const id = $props.id();

  async function open() {
    if (prompt) return;
    prompt = makePrompt(new URL(href, window.location.origin).href);
    await tick();
    dialog?.showModal();
  }
</script>

<button class="btn btn-outline btn-sm" type="button" aria-haspopup="dialog" aria-label={`AI zadanie: ${name}`} onclick={open}>
  <Sparkles size={15} aria-hidden="true" /> AI zadanie
</button>
{#if prompt}
  <dialog class="modal" bind:this={dialog} onclose={() => { prompt = ''; }} aria-labelledby={id}>
    <div class="modal-box">
      <h2 class="section-title" {id}>AI zadanie: {name}</h2>
      <p class="mt-2 text-sm text-muted">Skopírujte zadanie do chatbota podľa vlastného výberu. Zhrnutie si overte v pôvodných zdrojoch.</p>
      <div class="mt-4"><CopyText text={prompt} label="Kopírovať zadanie" preview="Text zadania" rows={8} expanded /></div>
      <form method="dialog" class="modal-action"><button class="btn btn-sm" type="submit">Zavrieť</button></form>
    </div>
    <form method="dialog" class="modal-backdrop"><button type="submit" aria-label="Zavrieť zadanie">Zavrieť</button></form>
  </dialog>
{/if}

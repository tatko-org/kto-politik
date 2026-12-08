<script lang="ts">
  import { ArrowRight } from '@lucide/svelte';
  import { institutionLabels, primaryRole } from '$lib/catalog';
  import type { Person } from '$lib/catalog-schema';

  let { person, label }: { person: Person; label?: string } = $props();
  const role = $derived(primaryRole(person));
  const initials = $derived(person.name.split(' ').map((word) => word[0]).slice(0, 2).join(''));
</script>

<a href={`/politici/${person.slug}/`} class="group flex h-full items-start gap-3 p-4 hover:bg-secondary/50 focus-visible:outline-offset-[-3px] sm:p-5">
  <span class="label-icon text-sm font-bold" aria-hidden="true">{initials}</span>
  <div class="min-w-0 flex-1">
    <p class="font-bold tracking-tight group-hover:text-primary">{person.name}</p>
    <p class="mt-0.5 text-sm leading-snug text-muted">{label || role.title}</p>
    {#if !label && role.institution !== 'party'}
      <p class="mt-1 text-xs font-semibold text-primary">{institutionLabels[role.institution]}</p>
    {/if}
  </div>
  <ArrowRight size={17} class="mt-1 shrink-0 text-primary" aria-hidden="true" />
</a>

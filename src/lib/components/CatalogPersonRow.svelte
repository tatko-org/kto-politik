<script lang="ts">
  import { base } from '$app/paths';
  import { buildPrompt, institutionLabels, primaryRole, relationshipLabels, searchQuery } from '$lib/catalog';
  import type { Person } from '$lib/catalog-schema';
  import { mpTitle, parliamentBySlug } from '$lib/person-records';
  import PersonRow from './PersonRow.svelte';

  let { person, label, parliament = false }: { person: Person; label?: string; parliament?: boolean } = $props();
  const mp = $derived(parliamentBySlug.get(person.slug));
  const role = $derived(primaryRole(person));
  const relationship = $derived(person.relationships.find((entry) => !entry.until && entry.kind !== 'group') ?? person.relationships.find((entry) => !entry.until));
  const context = $derived(label ?? (mp && (parliament || role.institution === 'national-council')
    ? `Klub alebo zaradenie: ${mp.group}`
    : relationship && `${relationshipLabels[relationship.kind]}: ${relationship.label}`));
</script>

<PersonRow name={person.name} href={`${base}/politici/${person.slug}/`}
  subtitle={parliament || role.institution === 'party' ? undefined : institutionLabels[role.institution]}
  description={parliament ? mpTitle : role.title} note={context}
  query={parliament ? `"${person.name}" Národná rada SR` : searchQuery(person)}
  makePrompt={(url) => buildPrompt(person, url)}
  source={parliament && mp ? { url: mp.officialUrl, label: 'Oficiálny profil NR SR', text: 'NR SR' } : undefined} />

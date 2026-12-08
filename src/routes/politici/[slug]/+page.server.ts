import { error } from '@sveltejs/kit';
import { partyById, people } from '$lib/catalog';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => people.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
  const person = people.find((item) => item.slug === params.slug);
  if (!person) error(404, 'Profil sa nenašiel.');
  const relationships = person.relationships.map((item) => {
    const party = item.partyId ? partyById.get(item.partyId) : undefined;
    return { ...item, party: party ? { slug: party.slug, name: party.name } : null };
  });
  return { person, relationships };
};

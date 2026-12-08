import { error } from '@sveltejs/kit';
import { coalitions2023, documentedPeople, hasEuropeanRepresentation, parties } from '$lib/catalog';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => parties.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
  const party = parties.find((item) => item.slug === params.slug);
  if (!party) error(404, 'Politický subjekt sa nenašiel.');
  const profiles = documentedPeople(party).map((person) => ({
    person,
    links: person.relationships.filter((item) => item.partyId === party.id)
  }));
  return {
    party, profiles,
    coalitions: coalitions2023.filter((coalition) => coalition.partyIds.includes(party.id)),
    inEP: hasEuropeanRepresentation(party)
  };
};

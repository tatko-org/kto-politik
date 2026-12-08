import { error } from '@sveltejs/kit';
import { partyById } from '$lib/catalog';
import { describeCandidacy, directoryPeople, linkedCandidateSlug, parliamentBySlug, type Candidacy } from '$lib/person-records';
import { electionSnapshot, type ElectionSnapshot } from '$lib/election-schema';
import type { ElectionId } from '$lib/elections';
import national from '../../../../static/data/volby/nrsr-2023.json';
import european from '../../../../static/data/volby/ep-2024.json';
import type { EntryGenerator, PageServerLoad } from './$types';

const bySlug = new Map(directoryPeople.map((person) => [person.slug, person]));
const candidaciesBySlug = new Map<string, Candidacy[]>();
const snapshots: [ElectionId, ElectionSnapshot][] = [
  ['nrsr-2023', electionSnapshot.parse(national)], ['ep-2024', electionSnapshot.parse(european)]
];
for (const [id, snapshot] of snapshots) {
  for (const row of snapshot.candidates) {
    const slug = linkedCandidateSlug(id, row);
    if (!slug) continue;
    const entries = candidaciesBySlug.get(slug) ?? [];
    entries.push(describeCandidacy(id, row, snapshot));
    candidaciesBySlug.set(slug, entries);
  }
}

export const entries: EntryGenerator = () => directoryPeople.map(({ slug }) => ({ slug }));

export const load: PageServerLoad = ({ params }) => {
  const person = bySlug.get(params.slug);
  if (!person) error(404, 'Profil sa nenašiel.');
  const relationships = person.relationships.map((item) => {
    const party = item.partyId ? partyById.get(item.partyId) : undefined;
    return { ...item, party: party ? { slug: party.slug, name: party.name } : null };
  });
  return {
    person, relationships,
    officialMpUrl: parliamentBySlug.get(person.slug)?.officialUrl,
    candidacies: candidaciesBySlug.get(person.slug) ?? []
  };
};

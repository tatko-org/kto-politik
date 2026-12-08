import { error } from '@sveltejs/kit';
import { coalitions2023, documentedPeople, hasEuropeanRepresentation, parties } from '$lib/catalog';
import { electionSnapshot } from '$lib/election-schema';
import { partyCandidateLists } from '$lib/party-candidates';
import { candidateHref, describeCandidacy } from '$lib/person-records';
import national from '../../../../static/data/volby/nrsr-2023.json';
import european from '../../../../static/data/volby/ep-2024.json';
import type { EntryGenerator, PageServerLoad } from './$types';

const snapshots = [
  { id: 'nrsr-2023', snapshot: electionSnapshot.parse(national) },
  { id: 'ep-2024', snapshot: electionSnapshot.parse(european) }
] as const;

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
    candidateLists: snapshots.flatMap(({ id, snapshot }) =>
      partyCandidateLists(party.id, snapshot).map((list) => ({
        ...list, id, checked: snapshot.checked,
        candidates: snapshot.candidates.filter((row) => row[4] === list.sourceIndex).map((row) => ({
          ...describeCandidacy(id, row, snapshot), href: candidateHref(id, row)
        }))
      }))
    ),
    coalitions: coalitions2023.filter((coalition) => coalition.partyIds.includes(party.id)),
    inEP: hasEuropeanRepresentation(party)
  };
};

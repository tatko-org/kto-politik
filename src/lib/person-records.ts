import { people } from './catalog.js';
import type { Person } from './catalog-schema.js';
import roster from './data/parliament.json';
import links from './data/person-links.json';
import type { Candidate, ElectionSnapshot } from './election-schema.js';
import { elections, officialMpProfile, type ElectionId } from './elections.js';

export const mpLinks: Partial<Record<number, string>> = links.parliament;
export const candidacyLinks: Partial<Record<ElectionId, Record<string, string>>> = links.candidacies;
const catalogBySlug = new Map(people.map((person) => [person.slug, person]));
const mpSource = { title: 'Prehľad poslancov a poslankýň', url: roster.source, checked: roster.checked, publisher: 'ParlamentSR.sk' };
export const mpTitle = 'Poslanec / poslankyňa NR SR';

export const parliamentRecords = roster.members.map((member) => {
  const name = `${member.first} ${member.last}`;
  const linked = catalogBySlug.get(mpLinks[member.id] ?? '');
  const catalogPerson = linked?.name === name ? linked : undefined;
  const person: Person = {
    name,
    slug: catalogPerson?.slug ?? `nrsr-${member.id}`,
    sortName: catalogPerson?.sortName ?? `${member.last} ${member.first}`,
    roles: [...(catalogPerson?.roles ?? []), { title: mpTitle, institution: 'national-council', source: mpSource }],
    relationships: [...(catalogPerson?.relationships ?? []), { kind: 'group', label: member.group, source: mpSource }]
  };
  return { ...member, person, officialUrl: officialMpProfile(member.id) };
});
export const parliamentBySlug = new Map(parliamentRecords.map((record) => [record.person.slug, record]));
const alphabet = new Intl.Collator('sk');
export const directoryPeople = [...people.filter((person) => !parliamentBySlug.has(person.slug)), ...parliamentRecords.map(({ person }) => person)]
  .sort((a, b) => alphabet.compare(a.sortName, b.sortName));

export const candidateName = ([first, last]: Candidate) => `${first} ${last}`;
export function candidateKey([, , number, , source, area, place, district]: Candidate) {
  return [source, area, place, district, number].map((value) => value ?? '-').join(':');
}

export function findCandidate(snapshot: ElectionSnapshot, key: string, name: string) {
  return snapshot.candidates.find((row) => candidateKey(row) === key && candidateName(row) === name);
}

export function linkedCandidateSlug(id: ElectionId, row: Candidate) {
  const slug = candidacyLinks[id]?.[`${row[4]}:${row[2]}`];
  return slug && catalogBySlug.get(slug)?.name === candidateName(row) ? slug : undefined;
}

export function candidateHref(id: ElectionId, row: Candidate) {
  const slug = linkedCandidateSlug(id, row);
  if (slug) return `/politici/${slug}/`;
  return `/politici/kandidat/?${new URLSearchParams({ volby: id, zaznam: candidateKey(row), meno: candidateName(row) })}`;
}

export function describeCandidacy(id: ElectionId, row: Candidate, snapshot: ElectionSnapshot) {
  const [, , number, nomination, sourceId, region, place, district, outcome] = row;
  return {
    id, key: candidateKey(row), name: candidateName(row), number, district, outcome,
    nomination: snapshot.nominations[nomination], source: snapshot.sources[sourceId], checked: snapshot.checked,
    area: region === null ? undefined : snapshot.areas[region],
    place: place === null ? undefined : snapshot.places[place]
  };
}
export type Candidacy = ReturnType<typeof describeCandidacy>;

export const ballotPosition = ({ number, district }: Candidacy) => `Č. kandidáta ${number}${district === null ? '' : ` · obvod ${district}`}`;
export const candidacyContext = ({ id, nomination, place, area }: Candidacy) => [elections[id].short, nomination, place, area].filter(Boolean).join(' · ');
export const candidacyLocation = ({ source, place, area }: Candidacy) => area ? [place, area, source.label].filter(Boolean).join(' · ') : undefined;

import raw from './data/catalog.json';
import type { Catalog, Institution, Party, Person, Relationship } from './catalog-schema.js';

// The build validates the version-controlled snapshot with catalog-schema.ts.
const data = raw as Catalog;
const alphabet = new Intl.Collator('sk');

export const parties = [...data.parties].sort((a, b) => alphabet.compare(a.name, b.name));
export const people = [...data.people].sort((a, b) => alphabet.compare(a.sortName, b.sortName));
export const coalitions2023 = data.coalitions2023;
export const partyById = new Map(parties.map((party) => [party.id, party]));
export const sources = {
  registry: 'https://rez.vs.minv.sk/PolitickeStrany',
  government: 'https://www.vlada.gov.sk/vlada-sr/clenovia-vlady/',
  europeanParliament: 'https://www.europarl.europa.eu/meps/sk/full-list/xml',
  nationalCouncil: 'https://www.nrsr.sk/web/?sid=poslanci/zoznam',
  election: 'https://volby.statistics.sk/nrsr/nrsr2023/sk/mandaty_strany.html'
};

export const partyTypes = { party: 'Politická strana', movement: 'Politické hnutie' } as const;
export const institutionLabels: Record<Institution, string> = {
  government: 'Vláda SR',
  'european-parliament': 'Európsky parlament',
  'national-council': 'Národná rada SR',
  party: 'Vedenie strany alebo hnutia'
};
export const relationshipLabels: Record<Relationship['kind'], string> = {
  'national-party': 'Vnútroštátna strana podľa EP',
  membership: 'Členstvo',
  leadership: 'Funkcia vo vedení podľa registra',
  candidacy: 'Kandidátna listina',
  group: 'Politická skupina',
  independent: 'Nezávislosť podľa zdroja'
};

export function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('sk').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function matchesSearch(query: string, ...fields: (string | undefined)[]) {
  const target = normalizeSearch(fields.filter(Boolean).join(' '));
  return normalizeSearch(query).split(' ').every((token) => target.includes(token));
}

const dateFormat = new Intl.DateTimeFormat('sk-SK', { dateStyle: 'long', timeZone: 'UTC' });
export const formatDate = (date: string) => dateFormat.format(new Date(`${date}T00:00:00Z`));

export function formatPeriod(from?: string, until?: string) {
  if (from && until) return `${formatDate(from)} – ${formatDate(until)}`;
  if (from) return `Od ${formatDate(from)}`;
  if (until) return `Do ${formatDate(until)}`;
  return '';
}

export function personChecked(person: Person) {
  return [...person.roles, ...person.relationships].map((claim) => claim.source.checked).sort().at(-1)!;
}

export function primaryRole(person: Person) {
  return person.roles.find((role) => !role.until) ?? person.roles[0];
}

export function documentedPeople(party: Party) {
  return people.filter((person) => person.relationships.some((item) => item.partyId === party.id));
}

export function hasEuropeanRepresentation(party: Party) {
  return documentedPeople(party).some((person) =>
    person.relationships.some((item) => item.kind === 'national-party' && item.partyId === party.id && !item.until) &&
    person.roles.some((role) => role.institution === 'european-parliament' && !role.until)
  );
}

export function googleUrl(query: string) {
  const url = new URL('https://www.google.com/search');
  url.search = new URLSearchParams({ q: query, pws: '0' }).toString();
  return url.href;
}

export function searchQuery(person: Person) {
  const role = primaryRole(person);
  return `"${person.name}" ${role.institution === 'party' ? role.title : institutionLabels[role.institution]}`;
}

export function buildPrompt(person: Person, profileUrl?: string) {
  const refs = [...new Set([...person.roles, ...person.relationships].map((item) => item.source.url))];
  return buildSourcePrompt(person.name, primaryRole(person).title, refs, profileUrl);
}

export function buildSourcePrompt(name: string, context: string, refs: string[], profileUrl?: string) {
  return [
    `Priprav stručný vecný profil v slovenčine: ${name} (${context}).`,
    ...(profileUrl ? [`Katalógový profil: ${profileUrl}`] : []),
    `Východiskové zdroje:\n${refs.map((url) => `- ${url}`).join('\n')}`,
    'Použi verejné a overiteľné zdroje súvisiace s verejnou činnosťou. Uprednostni primárne zdroje. Pri podstatných tvrdeniach uveď odkaz a dátum, ku ktorému informácia platí, ak je známy.',
    'Rozlíš súčasné a bývalé funkcie, členstvo v strane, kandidatúru a členstvo v politickej skupine. Jedno nevyvodzuj z druhého. Nespájaj záznamy len na základe rovnakého mena. Oddeľ doložené fakty od tvrdení a obvinení; pripíš ich zdroju. Nešpekuluj a nehodnoť osobu.',
    'Ak nemáš prístup na web alebo sa údaje nedajú overiť či si odporujú, povedz to. Nevymýšľaj dátumy, odkazy ani citácie.'
  ].join('\n\n');
}

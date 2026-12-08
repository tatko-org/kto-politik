import { deepStrictEqual, ok } from 'node:assert';
import { readFileSync } from 'node:fs';
import { catalogSchema } from '../src/lib/catalog-schema.js';
import { electionSnapshot, electionSummary, parliamentRoster } from '../src/lib/election-schema.js';
import { electionIds } from '../src/lib/elections.js';
import { candidacyLinks, directoryPeople, linkedCandidateSlug, mpLinks } from '../src/lib/person-records.js';

const readJson = (relativePath: string) => JSON.parse(readFileSync(new URL(relativePath, import.meta.url), 'utf8'));

const result = catalogSchema.safeParse(readJson('../src/lib/data/catalog.json'));
if (!result.success) {
  for (const issue of result.error.issues) console.error(`${issue.path.join('.')}: ${issue.message}`);
  process.exitCode = 1;
} else {
  console.log(`Catalog validated: ${result.data.parties.length} parties, ${result.data.people.length} people.`);
}

const summaries = readJson('../src/lib/data/election-index.json');
for (const id of electionIds) {
  const { checked, candidates, sources, areas } = electionSnapshot.parse(readJson(`../static/data/volby/${id}.json`));
  deepStrictEqual(electionSummary.parse(summaries[id]), { checked, sources, areas, count: candidates.length }, `${id}: summary does not match data`);
  const matched = new Map(candidates.flatMap((row) => {
    const slug = linkedCandidateSlug(id, row);
    return slug ? [[`${row[4]}:${row[2]}`, slug] as const] : [];
  }));
  deepStrictEqual(Object.fromEntries(matched), candidacyLinks[id] ?? {}, `${id}: stale candidacy profile link`);
  console.log(`Election validated: ${id}, ${candidates.length} candidate entries.`);
}
const roster = parliamentRoster.parse(readJson('../src/lib/data/parliament.json'));
for (const [id, slug] of Object.entries(mpLinks)) {
  const member = roster.members.find((member) => member.id === Number(id));
  ok(member && result.success && result.data.people.some((person) => person.slug === slug && person.name === `${member.first} ${member.last}`), `Stale MP profile link: ${id} → ${slug}`);
}
ok(directoryPeople.length === new Set(directoryPeople.map(({ slug }) => slug)).size, 'Duplicate person detail slug');
ok(!directoryPeople.some(({ slug }) => slug === 'kandidat'), 'Reserved candidate detail slug');
console.log(`National Council roster validated: ${roster.members.length} members.`);

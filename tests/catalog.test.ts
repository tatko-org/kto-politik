import assert from 'node:assert/strict';
import { test } from 'node:test';
import raw from '../src/lib/data/catalog.json';
import { catalogSchema } from '../src/lib/catalog-schema.js';
import { buildPrompt, documentedPeople, googleUrl, hasEuropeanRepresentation, matchesSearch, parties, people, searchQuery } from '../src/lib/catalog.js';

const person = people.find((item) => item.slug === 'lubica-karvasova')!;
const progressive = parties.find((item) => item.id === '218725')!;

test('the checked-in snapshot satisfies the schema and reference constraints', () => {
  assert.equal(catalogSchema.safeParse(raw).success, true);
});

test('validation rejects duplicate slugs, missing sources, impossible dates and broken links', () => {
  const invalid = structuredClone(raw);
  invalid.parties[1].slug = invalid.parties[0].slug;
  invalid.people[0].roles[0].source.title = '';
  assert.equal(catalogSchema.safeParse(invalid).success, false);

  const linked = structuredClone(raw);
  const chair = linked.people.flatMap((item) => item.relationships).find((item) => item.kind === 'leadership')!;
  chair.from = '2100-01-01';
  chair.partyId = '999999999';
  const result = catalogSchema.safeParse(linked);
  assert.equal(result.success, false);
  if (!result.success) {
    assert.ok(result.error.issues.some((issue) => issue.path.at(-1) === 'from'));
    assert.ok(result.error.issues.some((issue) => issue.path.at(-1) === 'partyId'));
  }
});

test('search ignores Slovak diacritics, word order and punctuation', () => {
  assert.ok(matchesSearch('karvasova lubica', person.name));
  assert.ok(matchesSearch('sas', 'Sloboda a Solidarita', 'SaS'));
  assert.ok(matchesSearch('HLAS - SD', 'HLAS - sociálna demokracia', 'HLAS - SD'));
  assert.equal(matchesSearch('odbor epidemiologie', person.name), false);
});

test('EP political groups are separate from parties and membership', () => {
  assert.ok(hasEuropeanRepresentation(progressive));
  assert.ok(documentedPeople(progressive).some((item) => item.slug === person.slug));
  assert.equal(person.relationships.find((item) => item.kind === 'group')?.partyId, undefined);
  assert.ok(person.relationships.some((item) => item.kind === 'national-party' && item.partyId === progressive.id));
  assert.ok(person.relationships.every((item) => item.kind !== 'membership'));
});

test('the external query encodes the input and asks Google to reduce personalization', () => {
  const query = `${searchQuery(person)} &pws=1#fragment`;
  const url = new URL(googleUrl(query));
  assert.equal(url.origin, 'https://www.google.com');
  assert.equal(url.searchParams.get('q'), query);
  assert.deepEqual(url.searchParams.getAll('pws'), ['0']);
  assert.equal(url.hash, '');
});

test('the AI prompt includes identity, public role, profile URL and verification guidance', () => {
  const profile = 'https://example.org/politici/lubica-karvasova/';
  const prompt = buildPrompt(person, profile);
  assert.ok(prompt.includes(person.name));
  assert.ok(prompt.includes(person.roles[0].title));
  assert.ok(prompt.includes(profile));
  assert.ok(prompt.includes(person.roles[0].source.url));
  assert.match(prompt, /Ak nemáš prístup na web/);
});
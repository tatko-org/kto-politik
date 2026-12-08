import { z } from 'zod';

const text = z.string().trim().min(1);
const date = z.iso.date();
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const partyId = z.string().regex(/^\d+$/);
const url = z.url({ protocol: /^https$/ });

const sourceSchema = z.strictObject({ title: text, url, checked: date, publisher: text });
const datedClaim = {
  source: sourceSchema,
  from: date.optional(),
  until: date.optional()
};

export const institutions = ['government', 'european-parliament', 'national-council', 'party'] as const;
export const relationshipKinds = ['national-party', 'membership', 'leadership', 'candidacy', 'group', 'independent'] as const;

const roleSchema = z.strictObject({
  ...datedClaim,
  title: text,
  institution: z.enum(institutions)
});

const relationshipSchema = z.strictObject({
  ...datedClaim,
  kind: z.enum(relationshipKinds),
  label: text,
  partyId: partyId.optional()
});

const personSchema = z.strictObject({
  slug,
  name: text,
  sortName: text,
  roles: z.array(roleSchema).min(1),
  relationships: z.array(relationshipSchema)
});

const partySchema = z.strictObject({
  id: partyId,
  slug,
  name: text,
  abbreviation: text.optional(),
  type: z.enum(['party', 'movement']).optional(),
  registeredOn: date.optional(),
  registry: sourceSchema,
  mandates2023: z.strictObject({ seats: z.number().int().positive().max(150), ballotLabel: text, source: sourceSchema }).optional()
});

const coalitionSchema = z.strictObject({
  name: text,
  partyIds: z.array(partyId).min(2),
  seats: z.number().int().positive().max(150),
  source: sourceSchema
});

export const catalogSchema = z.strictObject({
  parties: z.array(partySchema).min(1),
  people: z.array(personSchema).min(1),
  coalitions2023: z.array(coalitionSchema)
}).superRefine(({ people, parties, coalitions2023 }, ctx) => {
  const report = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message });
  const unique = <T>(records: T[], key: keyof T, path: string) => {
    const seen = new Set<T[keyof T]>();
    records.forEach((record, i) => {
      if (seen.has(record[key])) report([path, i, String(key)], 'Duplicate value');
      seen.add(record[key]);
    });
  };
  unique(people, 'slug', 'people');
  unique(parties, 'slug', 'parties');
  unique(parties, 'id', 'parties');
  const ids = new Set(parties.map((party) => party.id));

  function checkDates(claim: { from?: string; until?: string; source: Source }, path: (string | number)[]) {
    if (claim.from && claim.until && claim.until < claim.from) report([...path, 'until'], 'End date precedes start date');
    if (claim.from && claim.from > claim.source.checked) report([...path, 'from'], 'Start date follows source check');
    if (claim.until && claim.until > claim.source.checked) report([...path, 'until'], 'End date follows source check');
  }

  parties.forEach((party, i) => {
    if (party.registeredOn && party.registeredOn > party.registry.checked) report(['parties', i, 'registeredOn'], 'Registration date follows registry check');
  });
  people.forEach((person, i) => {
    person.roles.forEach((role, j) => checkDates(role, ['people', i, 'roles', j]));
    person.relationships.forEach((relationship, j) => {
      const path = ['people', i, 'relationships', j];
      checkDates(relationship, path);
      if (relationship.kind === 'group' || relationship.kind === 'independent') {
        if (relationship.partyId) report([...path, 'partyId'], 'Groups and independent profiles cannot link to a party');
      } else if (!relationship.partyId || !ids.has(relationship.partyId)) {
        report([...path, 'partyId'], 'Expected a catalog party ID');
      }
    });
  });
  coalitions2023.forEach((coalition, i) => {
    if (new Set(coalition.partyIds).size !== coalition.partyIds.length || coalition.partyIds.some((id) => !ids.has(id))) {
      report(['coalitions2023', i, 'partyIds'], 'Expected distinct catalog party IDs');
    }
  });
});

export type Catalog = z.infer<typeof catalogSchema>;
export type Source = z.infer<typeof sourceSchema>;
export type Party = z.infer<typeof partySchema>;
export type Person = z.infer<typeof personSchema>;
export type Relationship = z.infer<typeof relationshipSchema>;
export type Institution = (typeof institutions)[number];

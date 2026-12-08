import { z } from 'zod';

const text = z.string().trim().min(1);
const index = z.number().int().nonnegative();
const positive = z.number().int().positive();
const https = z.url({ protocol: /^https$/ });

// Given name, surname, ballot number, nomination, source, area, place, constituency, outcome.
// Tables in each snapshot index the repeated strings instead of duplicating them in every row.
const candidate = z.tuple([
  text, text, positive, index, index, index.nullable(), index.nullable(), positive.nullable(),
  z.enum(['elected', 'substitute', 'withdrawn', 'list-withdrawn']).nullable()
]);

const source = z.strictObject({ label: text, url: https });

export const electionSummary = z.strictObject({
  checked: z.iso.date(),
  count: positive,
  sources: z.array(source).min(1),
  areas: z.array(text)
});

export const electionSnapshot = z.strictObject({
  checked: z.iso.date(),
  sources: z.array(source).min(1),
  areas: z.array(text),
  places: z.array(text),
  nominations: z.array(text).min(1),
  candidates: z.array(candidate).min(1)
}).superRefine((snapshot, ctx) => {
  const keys = new Set<string>();
  snapshot.candidates.forEach(([, , position, nomination, sourceId, area, place, district], i) => {
    const path = ['candidates', i];
    if (nomination >= snapshot.nominations.length || sourceId >= snapshot.sources.length ||
      (area !== null && area >= snapshot.areas.length) || (place !== null && place >= snapshot.places.length)) {
      ctx.addIssue({ code: 'custom', path, message: 'Unknown candidate data reference' });
    }
    const key = [sourceId, area, place, district, position].join(':');
    if (keys.has(key)) ctx.addIssue({ code: 'custom', path, message: 'Duplicate ballot position in contest' });
    keys.add(key);
  });
});

export type Candidate = z.infer<typeof candidate>;
export type ElectionSnapshot = z.infer<typeof electionSnapshot>;
export type ElectionSummary = z.infer<typeof electionSummary>;

export const parliamentRoster = z.strictObject({
  checked: z.iso.date(),
  source: https,
  corroboration: https,
  members: z.array(z.strictObject({
    id: positive, first: text, last: text, group: text
  })).min(1).superRefine((list, ctx) => {
    const ids = new Set<number>();
    list.forEach(({ id }, index) => {
      if (ids.has(id)) ctx.addIssue({ code: 'custom', path: [index, 'id'], message: 'Duplicate MP ID' });
      ids.add(id);
    });
  })
});
export type ParliamentRoster = z.infer<typeof parliamentRoster>;

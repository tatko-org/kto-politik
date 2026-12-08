import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readSheet } from 'read-excel-file/node';
import { PDFParse } from 'pdf-parse';
import { z } from 'zod';
import { electionSnapshot, parliamentRoster, type Candidate, type ElectionSnapshot, type ElectionSummary } from '../src/lib/election-schema.js';
import { elections, localWorkbooks, workbookLink, type ElectionId } from '../src/lib/elections.js';

const [, , input, checked] = process.argv;
if (!input || !z.iso.date().safeParse(checked).success) throw new Error('Usage: npm run import:elections -- <input-directory> <YYYY-MM-DD>');
const snapshotDir = 'static/data/volby';
const summaries: Partial<Record<ElectionId, ElectionSummary>> = {};
const collator = new Intl.Collator('sk');

function clean(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing or invalid text: ${JSON.stringify(value)}`);
  return value.normalize('NFC').replace(/\s+/gu, ' ').trim();
}
function number(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) throw new Error(`Invalid ballot number or ID: ${value}`);
  return value;
}
function table() {
  const values: string[] = [];
  const indices = new Map<string, number>();
  return { values, add(raw: unknown) {
    const value = clean(raw);
    const index = indices.get(value);
    if (index !== undefined) return index;
    const next = values.push(value) - 1;
    indices.set(value, next);
    return next;
  } };
}
function snapshot() {
  const nominations = table(), areas = table(), places = table();
  const data: ElectionSnapshot = { checked, sources: [], areas: areas.values, places: places.values, nominations: nominations.values, candidates: [] };
  return { data, nominations, areas, places };
}
async function save(id: ElectionId, data: ElectionSnapshot) {
  data.candidates.sort((a, b) => collator.compare(a[1], b[1]) || collator.compare(a[0], b[0]));
  const valid = electionSnapshot.parse(data);
  summaries[id] = { checked, count: valid.candidates.length, areas: valid.areas, sources: valid.sources };
  await writeFile(`${snapshotDir}/${id}.json`, `${JSON.stringify(valid)}\n`);
  console.log(`${id}: ${valid.candidates.length} candidate entries`);
}

const simplify = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}]/gu, '');

async function national(id: 'nrsr-2023' | 'ep-2024') {
  const european = id === 'ep-2024';
  const { data, nominations } = snapshot();
  const rows = await readSheet(resolve(input, european ? 'EP24-results.xlsx' : 'NR23-results.xlsx'));
  if (rows[2]?.[0] !== 'Číslo politického subjektu' || rows[2]?.[4] !== 'Meno' || rows[2]?.[5] !== 'Priezvisko') throw new Error(`${id}: Unexpected workbook columns`);
  const tabs = Map.groupBy(rows.slice(3), (row) => number(row[0]));
  for (let list = 1; list <= (european ? 24 : 25); list++) {
    const listNo = String(list).padStart(2, '0');
    const file = european ? `${list === 24 ? 'EP25' : 'EP24'}_ZZK${listNo}.pdf` : `NR23_${listNo}.pdf`;
    const pdf = new PDFParse({ data: await readFile(resolve(input, european ? 'ep-pdfs' : 'nr-pdfs', file)) });
    let listed: Map<number, string>;
    try {
      const { text } = await pdf.getText();
      listed = new Map([...text.matchAll(/^\s*(\d{1,3})\.\s+([^,\n]+)/gm)].map(([, pos, name]) => [Number(pos), clean(name)]));
    } finally { await pdf.destroy(); }
    const votes = tabs.get(list) ?? [];
    const withdrawnList = european && list === 7;
    if (withdrawnList && (listed.size !== 15 || votes.length)) throw new Error(`${id}: Verify the withdrawal of list 7 again`);
    if (!listed.size || (!withdrawnList && listed.size !== votes.length)) throw new Error(`${id}: Candidate count differs from the ministry ballot on list ${list}`);
    const label = withdrawnList ? 'Pirátska strana - Slovensko' : clean(votes[0][1]);
    const source = data.sources.push({ label: `${list}. ${label}`, url: elections[id].ballot + file }) - 1;
    const nomination = nominations.add(label);
    if (withdrawnList) {
      for (const [pos, name] of listed) {
        const words = name.split(' ');
        data.candidates.push([clean(words.slice(0, -1).join(' ')), clean(words.at(-1)), pos, nomination, source, null, null, null, 'list-withdrawn']);
      }
      continue;
    }
    for (const [, , , rawPos, first, last, , , note] of votes) {
      const pos = number(rawPos), given = clean(first), surname = clean(last);
      if (!listed.has(pos)) throw new Error(`${id}: List ${list}, no ballot candidate #${pos}`);
      if (simplify(listed.get(pos)!) !== simplify(`${given} ${surname}`)) {
        // The ministry supplies the registered list; the structured results supply the name spelling.
        console.warn(`${id}, list ${list} #${pos}: review name difference, ${listed.get(pos)} vs. ${given} ${surname}`);
      }
      const status: Candidate[8] = note === 'zvolený' ? 'elected' : note === 'náhradník' ? 'substitute' : note === 'X' ? 'withdrawn' : null;
      if (note !== null && status === null) throw new Error(`${id}: Unknown outcome ${note}`);
      data.candidates.push([given, surname, pos, nomination, source, null, null, null, status]);
    }
  }
  await save(id, data);
}

async function local(id: keyof typeof localWorkbooks) {
  const { data, nominations, areas, places } = snapshot();
  for (const { file, folder, label, cols } of localWorkbooks[id]) {
    const source = data.sources.push({ label, url: workbookLink(folder, file) }) - 1;
    const rows = await readSheet(resolve(input, file));
    if (rows[2]?.[cols.first] !== 'Meno' || rows[2]?.[cols.last] !== 'Priezvisko' || !String(rows[2]?.[cols.nomination]).startsWith('Názov politickej strany')) {
      throw new Error(`${file}: Unexpected workbook columns`);
    }
    for (const row of rows.slice(3)) {
      data.candidates.push([
        clean(row[cols.first]), clean(row[cols.last]), number(row[cols.number]), nominations.add(row[cols.nomination]), source,
        areas.add(row[cols.area]), 'place' in cols ? places.add(row[cols.place]) : null,
        'district' in cols ? number(row[cols.district]) : null, null
      ]);
    }
  }
  await save(id, data);
}

async function roster() {
  const source = 'https://parlamentsr.sk/poslanci';
  const corroboration = 'https://sk.wikipedia.org/w/index.php?oldid=8398819';
  const rows = z.array(z.object({ nrsr_id: z.number(), name: z.string(), active: z.boolean(), term: z.number(), party: z.string() }))
    .parse(JSON.parse(await readFile(resolve(input, 'public-mps.json'), 'utf8')));
  const members = rows.filter((item) => item.active && item.term === 9).map((item) => {
    const [last, first] = item.name.split(',');
    return { id: number(item.nrsr_id), first: clean(first), last: clean(last), group: clean(item.party) };
  }).sort((a, b) => collator.compare(a.last, b.last) || collator.compare(a.first, b.first));
  if (members.length !== 150) throw new Error('Verify the current roster before changing its count');
  const data = parliamentRoster.parse({ checked, source, corroboration, members });
  await writeFile('src/lib/data/parliament.json', `${JSON.stringify(data, null, 2)}\n`);
  console.log(`National Council: ${members.length} active MPs`);
}

await mkdir(snapshotDir, { recursive: true });
await national('nrsr-2023');
await national('ep-2024');
await local('vuc-2026');
await local('komunalne-2026');
await roster();
await writeFile('src/lib/data/election-index.json', `${JSON.stringify(summaries, null, 2)}\n`);
import { parties } from './catalog.js';
import type { ElectionSummary } from './election-schema.js';

// Exact ballot labels only: never infer a party from a substring, candidate name,
// parliamentary club, or position on another party's list. Historical names and
// joint lists are explicit so that renames do not silently break the association.
const ballotAliases: Record<string, string[]> = {
  'Kresťanskodemokratické hnutie': ['152973'],
  'Kresťanská únia': ['153164'],
  'SME RODINA': ['200623'],
  'SZÖVETSÉG - Magyarok. Nemzetiségek. Regiók. | ALIANCIA - Maďari. Národnosti. Regióny': ['224412'],
  'OĽANO A PRIATELIA: OBYČAJNÍ ĽUDIA (OĽANO), NEZÁVISLÍ KANDIDÁTI (NEKA), NOVA, SLOBODNÍ A ZODPOVEDNÍ, PAČIVALE ROMA, MAGYAR SZÍVEK a Kresťanská únia a ZA ĽUDÍ': ['201471', '153164', '223985'],
  'SLOVENSKO, ZA ĽUDÍ': ['201471', '223985'],
  'Maďarské fórum, Občianski demokrati Slovenska, Za regióny, Rómska koalícia, Demokratická strana': ['222639', '208879']
};

export function nominationPartyIds(label: string): string[] {
  return ballotAliases[label] ?? parties.filter((party) => party.name === label).map((party) => party.id);
}

export function partyCandidateLists(partyId: string, summary: Pick<ElectionSummary, 'sources'>) {
  return summary.sources.flatMap((source, sourceIndex) => {
    // National source labels have the original ballot list number as a prefix.
    const nomination = source.label.replace(/^\d+\. /u, '');
    const ids = nominationPartyIds(nomination);
    return ids.includes(partyId) ? [{ sourceIndex, nomination, joint: ids.length > 1, source }] : [];
  });
}

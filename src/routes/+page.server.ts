import { parties, people } from '$lib/catalog';
import elections from '$lib/data/election-index.json';
import parliament from '$lib/data/parliament.json';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
  partyCount: parties.length,
  profileCount: people.length,
  candidacyCount: Object.values(elections).reduce((total, election) => total + election.count, 0),
  mpCount: parliament.members.length
});

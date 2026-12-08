import { error } from '@sveltejs/kit';
import { electionIds, type ElectionId } from '$lib/elections';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => electionIds.map((election) => ({ election }));

export const load: PageLoad = ({ params }) => {
  const id = electionIds.find((item) => item === params.election);
  if (!id) error(404, 'Tieto voľby v katalógu nie sú.');
  return { id: id as ElectionId };
};

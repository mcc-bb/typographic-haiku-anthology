// Haiku data layer for the GitHub Pages version of the site.
// Poems are stored in Supabase (a hosted Postgres database). The page talks to
// it through a few database functions (see supabase/setup.sql), so the private
// owner tokens are never readable from the browser.
//
// If the Supabase settings are missing, the site falls back to the archived
// poems in public/haikus.json (read-only).
import { useMutation, useQuery } from '@tanstack/react-query';

export type Haiku = {
  id: number;
  title: string;
  authorName: string | null;
  lines: string[];
  createdAt: string;
};

type HaikuStats = { count: number; latestCreatedAt: string | null };

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const hasDatabase = Boolean(SUPABASE_URL && SUPABASE_KEY);

async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  if (!hasDatabase) throw new Error('The poem database is not connected yet.');
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY!,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  if (!response.ok) throw new Error(`Database request failed (${response.status})`);
  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

type HaikuRow = {
  id: number;
  title: string;
  author_name: string | null;
  lines: string[];
  created_at: string;
};

const fromRow = (row: HaikuRow): Haiku => ({
  id: row.id,
  title: row.title,
  authorName: row.author_name,
  lines: row.lines,
  createdAt: new Date(row.created_at).toISOString(),
});

async function loadArchive(): Promise<Haiku[]> {
  const response = await fetch(`${import.meta.env.BASE_URL}haikus.json`);
  if (!response.ok) throw new Error('Could not load the archive');
  return response.json();
}

export async function listHaikus(params?: { limit?: number }): Promise<Haiku[]> {
  if (!hasDatabase) return (await loadArchive()).slice(0, params?.limit ?? 50);
  const rows = await rpc<HaikuRow[]>('list_haikus', { max_count: params?.limit ?? 50 });
  return rows.map(fromRow);
}

export async function getHaikuStats(): Promise<HaikuStats> {
  if (!hasDatabase) {
    const archive = await loadArchive();
    const latest = archive.map((h) => h.createdAt).sort().at(-1) ?? null;
    return { count: archive.length, latestCreatedAt: latest };
  }
  const rows = await rpc<{ count: number; latest_created_at: string | null }[]>('haiku_stats');
  const row = rows?.[0];
  return {
    count: Number(row?.count ?? 0),
    latestCreatedAt: row?.latest_created_at ? new Date(row.latest_created_at).toISOString() : null,
  };
}

export async function listOwnedHaikuIds({ ownerToken }: { ownerToken: string }): Promise<number[]> {
  if (!hasDatabase) return [];
  const ids = await rpc<number[]>('owned_haiku_ids', { owner_token: ownerToken });
  return (ids || []).map(Number);
}

export const getListHaikusQueryKey = (params?: { limit?: number }) =>
  ['/api/haikus', ...(params ? [params] : [])] as const;

export const getGetHaikuStatsQueryKey = () => ['/api/haikus/stats'] as const;

export function useListHaikus(params?: { limit?: number }) {
  return useQuery({ queryKey: getListHaikusQueryKey(params), queryFn: () => listHaikus(params) });
}

export function useGetHaikuStats() {
  return useQuery({ queryKey: getGetHaikuStatsQueryKey(), queryFn: getHaikuStats });
}

type CreateHaikuVariables = {
  data: { title: string; authorName: string | null; lines: string[]; ownerToken: string };
};

export function useCreateHaiku() {
  return useMutation({
    mutationFn: async ({ data }: CreateHaikuVariables): Promise<Haiku> => {
      const rows = await rpc<HaikuRow[]>('create_haiku', {
        haiku_title: data.title,
        haiku_author: data.authorName,
        line_1: data.lines[0],
        line_2: data.lines[1],
        line_3: data.lines[2],
        owner_token: data.ownerToken,
      });
      return fromRow(rows[0]);
    },
  });
}

type DeleteHaikuVariables = { id: number; data: { ownerToken: string } };

export function useDeleteHaiku() {
  return useMutation({
    mutationFn: async ({ id, data }: DeleteHaikuVariables): Promise<void> => {
      const deleted = await rpc<boolean>('delete_haiku', { haiku_id: id, owner_token: data.ownerToken });
      if (!deleted) throw new Error('Only the browser that submitted this poem can delete it.');
    },
  });
}

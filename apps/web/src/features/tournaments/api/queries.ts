import {
  TournamentSchema,
  TournamentSummarySchema,
  type CreateTournament,
  type Tournament,
} from '@gwent/shared';
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { useProfile } from '@/features/account';
import { apiRequest } from '@/shared/api/http';
import { TOURNAMENT_QUERY_KEYS, TOURNAMENT_REFRESH_MS } from '../constants/tournaments';

const isLive = (tournament?: Tournament) => !tournament || tournament.status !== 'finished';

const keepTournament = (client: QueryClient, tournament: Tournament) => {
  client.setQueryData(TOURNAMENT_QUERY_KEYS.tournament(tournament.code), tournament);
  void client.invalidateQueries({ queryKey: ['tournaments', 'mine'] });
};

/**
 * Fetches a tournament, refreshing it while it is open or running.
 *
 * @param code - Tournament code (an empty code skips the request).
 * @returns The tournament query.
 */
export const useTournament = (code: string) =>
  useQuery({
    queryKey: TOURNAMENT_QUERY_KEYS.tournament(code),
    enabled: !!code,
    queryFn: ({ signal }) =>
      apiRequest(`/tournaments/${code}`, { schema: TournamentSchema, signal }),
    refetchInterval: (query) => (isLive(query.state.data) ? TOURNAMENT_REFRESH_MS : false),
  });

/**
 * Fetches the latest tournaments of the signed-in account.
 *
 * @returns The tournaments query (disabled without an account).
 */
export const useMyTournaments = () => {
  const profile = useProfile();
  const profileId = profile?.id ?? '';
  return useQuery({
    queryKey: TOURNAMENT_QUERY_KEYS.mine(profileId),
    enabled: !!profile,
    queryFn: ({ signal }) =>
      apiRequest(`/profiles/${profileId}/tournaments`, {
        schema: z.array(TournamentSummarySchema),
        signal,
      }),
  });
};

/**
 * Creates a tournament hosted by the signed-in account.
 *
 * @returns The create mutation.
 */
export const useCreateTournament = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (tournament: CreateTournament) =>
      apiRequest('/tournaments', { method: 'POST', body: tournament, schema: TournamentSchema }),
    onSuccess: (tournament) => keepTournament(client, tournament),
  });
};

const postAction = (code: string, path: string, body?: unknown) =>
  apiRequest('/tournaments/' + code + path, {
    method: 'POST',
    ...(body !== undefined && { body }),
    schema: TournamentSchema,
  });

/**
 * Adds the signed-in account to an open tournament.
 *
 * @param code - Tournament code.
 * @returns The join mutation.
 */
export const useJoinTournament = (code: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => postAction(code, '/players'),
    onSuccess: (tournament) => keepTournament(client, tournament),
  });
};

/**
 * Removes the signed-in account from a tournament that did not start.
 *
 * @param code - Tournament code.
 * @returns The leave mutation.
 */
export const useLeaveTournament = (code: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiRequest('/tournaments/' + code + '/players/me', {
        method: 'DELETE',
        schema: TournamentSchema,
      }),
    onSuccess: (tournament) => keepTournament(client, tournament),
  });
};

/**
 * Starts a tournament (host only).
 *
 * @param code - Tournament code.
 * @returns The start mutation.
 */
export const useStartTournament = (code: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => postAction(code, '/start'),
    onSuccess: (tournament) => keepTournament(client, tournament),
  });
};

/**
 * Gives a ready match to one of its players (host only).
 *
 * @param code - Tournament code.
 * @returns The walkover mutation.
 */
export const useGiveWalkover = (code: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ matchId, winnerId }: { matchId: string; winnerId: string }) =>
      postAction(code, '/matches/' + matchId + '/walkover', { winnerId }),
    onSuccess: (tournament) => keepTournament(client, tournament),
  });
};

/**
 * Takes the account's match by walkover when the opponent did not come in time.
 *
 * @param code - Tournament code.
 * @returns The claim mutation.
 */
export const useClaimWalkover = (code: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (matchId: string) => postAction(code, '/matches/' + matchId + '/claim'),
    onSuccess: (tournament) => keepTournament(client, tournament),
  });
};

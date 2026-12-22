import {
  TournamentSchema,
  TournamentSummarySchema,
  type CreateTournament,
  type Tournament,
} from '@gwent/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { useProfile } from '@/features/account';
import { apiRequest } from '@/shared/api/http';
import { TOURNAMENT_QUERY_KEYS, TOURNAMENT_REFRESH_MS } from '../constants/tournaments';

interface WalkoverInput {
  matchId: string;
  winnerId: string;
}

const isLive = (tournament?: Tournament) => !tournament || tournament.status !== 'finished';

const useTournamentMutation = <Input = void>(mutationFn: (input: Input) => Promise<Tournament>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (tournament) => {
      client.setQueryData(TOURNAMENT_QUERY_KEYS.tournament(tournament.code), tournament);
      void client.invalidateQueries({ queryKey: TOURNAMENT_QUERY_KEYS.allMine });
    },
  });
};

const postAction = (code: string, path: string, body?: unknown) =>
  apiRequest(`/tournaments/${code}${path}`, {
    method: 'POST',
    ...(body !== undefined && { body }),
    schema: TournamentSchema,
  });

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
export const useCreateTournament = () =>
  useTournamentMutation((tournament: CreateTournament) =>
    apiRequest('/tournaments', { method: 'POST', body: tournament, schema: TournamentSchema }),
  );

/**
 * Adds the signed-in account to an open tournament.
 *
 * @param code - Tournament code.
 * @returns The join mutation.
 */
export const useJoinTournament = (code: string) =>
  useTournamentMutation(() => postAction(code, '/players'));

/**
 * Removes the signed-in account from a tournament that did not start.
 *
 * @param code - Tournament code.
 * @returns The leave mutation.
 */
export const useLeaveTournament = (code: string) =>
  useTournamentMutation(() =>
    apiRequest(`/tournaments/${code}/players/me`, {
      method: 'DELETE',
      schema: TournamentSchema,
    }),
  );

/**
 * Starts a tournament (host only).
 *
 * @param code - Tournament code.
 * @returns The start mutation.
 */
export const useStartTournament = (code: string) =>
  useTournamentMutation(() => postAction(code, '/start'));

/**
 * Gives a ready match to one of its players (host only).
 *
 * @param code - Tournament code.
 * @returns The walkover mutation.
 */
export const useGiveWalkover = (code: string) =>
  useTournamentMutation(({ matchId, winnerId }: WalkoverInput) =>
    postAction(code, `/matches/${matchId}/walkover`, { winnerId }),
  );

/**
 * Takes the account's match by walkover when the opponent did not come in time.
 *
 * @param code - Tournament code.
 * @returns The claim mutation.
 */
export const useClaimWalkover = (code: string) =>
  useTournamentMutation((matchId: string) => postAction(code, `/matches/${matchId}/claim`));

import {
  TournamentSchema,
  TournamentSummarySchema,
  type CreateTournament,
  type Tournament,
} from '@gwent/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { useAccountRequest, useProfileQuery } from '@/features/account';
import { apiRequest } from '@/shared/api/http';
import { TOURNAMENT_QUERY_KEYS, TOURNAMENT_REFRESH_MS } from '../constants/tournaments';

interface WalkoverInput {
  matchId: string;
  winnerId: string;
}

type AccountRequest = ReturnType<typeof useAccountRequest>['request'];

const MY_TOURNAMENTS_RESOURCE = 'tournaments';

const isLive = (tournament?: Tournament) => !tournament || tournament.status !== 'finished';

const useTournamentMutation = <Input = void>(
  send: (request: AccountRequest, input: Input) => Promise<Tournament>,
) => {
  const client = useQueryClient();
  const { request, resourceKey } = useAccountRequest();
  return useMutation({
    mutationFn: (input: Input) => send(request, input),
    onSuccess: (tournament) => {
      client.setQueryData(TOURNAMENT_QUERY_KEYS.tournament(tournament.code), tournament);
      void client.invalidateQueries({ queryKey: resourceKey(MY_TOURNAMENTS_RESOURCE) });
    },
  });
};

const postAction = (request: AccountRequest, code: string, path: string, body?: unknown) =>
  request(`/tournaments/${code}${path}`, {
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
export const useMyTournaments = () =>
  useProfileQuery({
    resource: MY_TOURNAMENTS_RESOURCE,
    schema: z.array(TournamentSummarySchema),
  });

/**
 * Creates a tournament hosted by the signed-in account.
 *
 * @returns The create mutation.
 */
export const useCreateTournament = () =>
  useTournamentMutation((request, tournament: CreateTournament) =>
    request('/tournaments', { method: 'POST', body: tournament, schema: TournamentSchema }),
  );

/**
 * Adds the signed-in account to an open tournament.
 *
 * @param code - Tournament code.
 * @returns The join mutation.
 */
export const useJoinTournament = (code: string) =>
  useTournamentMutation((request) => postAction(request, code, '/players'));

/**
 * Removes the signed-in account from a tournament that did not start.
 *
 * @param code - Tournament code.
 * @returns The leave mutation.
 */
export const useLeaveTournament = (code: string) =>
  useTournamentMutation((request) =>
    request(`/tournaments/${code}/players/me`, {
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
  useTournamentMutation((request) => postAction(request, code, '/start'));

/**
 * Gives a ready match to one of its players (host only).
 *
 * @param code - Tournament code.
 * @returns The walkover mutation.
 */
export const useGiveWalkover = (code: string) =>
  useTournamentMutation((request, { matchId, winnerId }: WalkoverInput) =>
    postAction(request, code, `/matches/${matchId}/walkover`, { winnerId }),
  );

/**
 * Takes the account's match by walkover when the opponent did not come in time.
 *
 * @param code - Tournament code.
 * @returns The claim mutation.
 */
export const useClaimWalkover = (code: string) =>
  useTournamentMutation((request, matchId: string) =>
    postAction(request, code, `/matches/${matchId}/claim`),
  );

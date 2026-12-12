import { DeckRecordSchema, type SaveDeck } from '@gwent/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { useAccountRequest, useProfileQuery } from '@/features/account';

const DECKS_RESOURCE = 'decks';

/** A deck to save; with an id, it replaces that saved deck. */
interface SaveDeckInput extends SaveDeck {
  id?: string;
}

/**
 * Fetches the decks saved on the server.
 *
 * @returns The decks query (disabled without an account).
 */
export const useServerDecks = () =>
  useProfileQuery({ resource: DECKS_RESOURCE, schema: z.array(DeckRecordSchema) });

/**
 * Saves a deck on the server, updating it when an id is given.
 *
 * @returns The save mutation.
 */
export const useSaveDeck = () => {
  const client = useQueryClient();
  const { request, profilePath, resourceKey } = useAccountRequest();
  return useMutation({
    mutationFn: ({ id, ...body }: SaveDeckInput) => {
      const decksPath = profilePath(DECKS_RESOURCE);
      return request(id ? `${decksPath}/${id}` : decksPath, {
        method: id ? 'PUT' : 'POST',
        body,
        schema: DeckRecordSchema,
      });
    },
    onSuccess: () => client.invalidateQueries({ queryKey: resourceKey(DECKS_RESOURCE) }),
  });
};

/**
 * Deletes a deck saved on the server.
 *
 * @returns The delete mutation.
 */
export const useDeleteDeck = () => {
  const client = useQueryClient();
  const { request, profilePath, resourceKey } = useAccountRequest();
  return useMutation({
    mutationFn: (deckId: string) =>
      request(`${profilePath(DECKS_RESOURCE)}/${deckId}`, { method: 'DELETE' }),
    onSuccess: () => client.invalidateQueries({ queryKey: resourceKey(DECKS_RESOURCE) }),
  });
};

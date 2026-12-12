import { CollectionSchema } from '@gwent/shared';
import { useProfileQuery } from '@/features/account';

/**
 * Fetches the cards of the signed-in account and the next reward of each faction.
 *
 * @returns The collection query (disabled without an account).
 */
export const useCollection = () =>
  useProfileQuery({ resource: 'collection', schema: CollectionSchema });

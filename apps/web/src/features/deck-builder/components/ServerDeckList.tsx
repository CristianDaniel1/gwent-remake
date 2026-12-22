import type { DeckList } from '@gwent/engine';
import { Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { LoadingState } from '@/shared/ui/LoadingState';
import { useDeleteDeck, useServerDecks } from '../api/server-decks';
import { ServerDeckRow } from './ServerDeckRow';

interface ServerDeckListProps {
  onLoad: (deck: DeckList) => void;
}

export const ServerDeckList = ({ onLoad }: ServerDeckListProps) => {
  const { t: translate } = useTranslation();
  const decks = useServerDecks();
  const remove = useDeleteDeck();

  if (!decks.data) return decks.isError ? <ErrorMessage /> : <LoadingState />;
  if (!decks.data.length)
    return <EmptyState compact icon={Layers} title={translate('server.empty')} />;

  return (
    <>
      {remove.isError && <ErrorMessage />}
      <ul className="flex max-h-[24cqw] flex-col gap-[0.4cqw] overflow-y-auto">
        {decks.data.map((record) => (
          <ServerDeckRow
            key={record.id}
            record={record}
            busy={remove.isPending}
            onLoad={() => onLoad(record.deck)}
            onRemove={() => remove.mutate(record.id)}
          />
        ))}
      </ul>
    </>
  );
};

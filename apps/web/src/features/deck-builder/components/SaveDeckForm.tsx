import type { DeckList } from '@gwent/engine';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFactionText } from '@/shared/i18n/useFactionText';
import { Button } from '@/shared/ui/Button';
import { TextField } from '@/shared/ui/TextField';
import { useSaveDeck, useServerDecks } from '../api/server-decks';

interface SaveDeckFormProps {
  deck: DeckList;
  onResult: (message: string) => void;
}

export const SaveDeckForm = ({ deck, onResult }: SaveDeckFormProps) => {
  const { t: translate } = useTranslation();
  const factionText = useFactionText();
  const decks = useServerDecks();
  const save = useSaveDeck();
  const [name, setName] = useState(() => factionText(deck.faction));
  const nameId = useId();
  const trimmedName = name.trim();

  return (
    <form
      className="flex items-end gap-[1.4cqw]"
      onSubmit={(event) => {
        event.preventDefault();
        const existing = decks.data?.find((record) => record.name === trimmedName);
        save.mutate(
          { name: trimmedName, deck, ...(existing ? { id: existing.id } : {}) },
          {
            onSuccess: () => onResult(translate('server.saved')),
            onError: () => onResult(translate('server.error')),
          },
        );
      }}
    >
      <TextField
        id={nameId}
        label={translate('server.saveAs')}
        value={name}
        maxLength={60}
        onChange={(event) => setName(event.target.value)}
        className="flex-1"
      />
      <Button variant="primary" type="submit" disabled={!trimmedName || save.isPending}>
        {translate('server.save')}
      </Button>
    </form>
  );
};

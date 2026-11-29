import type { DeckList } from '@gwent/engine';
import { decodeDeckCode, encodeDeckCode } from '@gwent/shared';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { CopyButton } from '@/shared/ui/CopyButton';
import { Modal } from '@/shared/ui/Modal';
import { TextField } from '@/shared/ui/TextField';

interface DeckCodeModalProps {
  deck: DeckList;
  onLoad: (deck: DeckList) => void;
  onClose: () => void;
}

export const DeckCodeModal = ({ deck, onLoad, onClose }: DeckCodeModalProps) => {
  const { t: translate } = useTranslation();
  const [pasted, setPasted] = useState('');
  const [invalid, setInvalid] = useState(false);
  const currentId = useId();
  const pastedId = useId();
  const code = encodeDeckCode(deck);

  const loadCode = () => {
    const decoded = decodeDeckCode(pasted);
    setInvalid(!decoded);
    if (decoded) onLoad(decoded);
  };

  return (
    <Modal title={translate('deckBuilder.codeTitle')} onClose={onClose}>
      <div className="flex w-[40cqw] flex-col gap-[1.4cqw] text-body">
        <div className="flex flex-col gap-[0.5cqw]">
          <TextField
            id={currentId}
            label={translate('deckBuilder.codeCurrent')}
            readOnly
            value={code}
            onFocus={(event) => event.target.select()}
            className="[&_input]:font-mono"
          />
          <CopyButton text={code} label={translate('deckBuilder.codeCopy')} className="self-end" />
        </div>

        <form
          className="flex items-end gap-[1.4cqw]"
          onSubmit={(event) => {
            event.preventDefault();
            loadCode();
          }}
        >
          <TextField
            id={pastedId}
            label={translate('deckBuilder.codePaste')}
            value={pasted}
            maxLength={600}
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => setPasted(event.target.value)}
            className="flex-1 [&_input]:font-mono"
          />
          <Button type="submit" variant="primary" disabled={!pasted.trim()}>
            {translate('deckBuilder.codeLoad')}
          </Button>
        </form>

        {invalid && (
          <p role="status" className="text-danger-light">
            {translate('deckBuilder.codeInvalid')}
          </p>
        )}
      </div>
    </Modal>
  );
};

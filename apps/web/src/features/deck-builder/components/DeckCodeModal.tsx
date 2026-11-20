import type { DeckList } from '@gwent/engine';
import { decodeDeckCode, encodeDeckCode } from '@gwent/shared';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { reportError } from '@/shared/lib/report-error';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { CODE_INPUT } from '../constants/styles';

interface DeckCodeModalProps {
  deck: DeckList;
  onLoad: (deck: DeckList) => void;
  onClose: () => void;
}

export const DeckCodeModal = ({ deck, onLoad, onClose }: DeckCodeModalProps) => {
  const { t: translate } = useTranslation();
  const [pasted, setPasted] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const currentId = useId();
  const pastedId = useId();
  const code = encodeDeckCode(deck);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setMessage(translate('deckBuilder.codeCopied'));
    } catch (error) {
      reportError('deck code: copy', error);
      setMessage(translate('deckBuilder.codeCopyFailed'));
    }
  };

  const loadCode = () => {
    const decoded = decodeDeckCode(pasted);
    if (!decoded) {
      setMessage(translate('deckBuilder.codeInvalid'));
      return;
    }
    onLoad(decoded);
  };

  return (
    <Modal
      title={translate('deckBuilder.codeTitle')}
      footer={<Button onClick={onClose}>{translate('match.close')}</Button>}
    >
      <div className="flex w-[40cqw] flex-col gap-[0.8cqw] text-[1cqw]">
        <label htmlFor={currentId}>{translate('deckBuilder.codeCurrent')}</label>
        <div className="flex gap-[0.5cqw]">
          <input
            id={currentId}
            readOnly
            value={code}
            onFocus={(event) => event.target.select()}
            className={CODE_INPUT}
          />
          <Button onClick={() => void copyCode()}>{translate('deckBuilder.codeCopy')}</Button>
        </div>

        <form
          className="flex flex-col gap-[0.4cqw]"
          onSubmit={(event) => {
            event.preventDefault();
            loadCode();
          }}
        >
          <label htmlFor={pastedId}>{translate('deckBuilder.codePaste')}</label>
          <div className="flex gap-[0.5cqw]">
            <input
              id={pastedId}
              value={pasted}
              maxLength={600}
              spellCheck={false}
              autoComplete="off"
              onChange={(event) => setPasted(event.target.value)}
              className={CODE_INPUT}
            />
            <Button type="submit" disabled={!pasted.trim()}>
              {translate('deckBuilder.codeLoad')}
            </Button>
          </div>
        </form>

        {message && <p role="status">{message}</p>}
      </div>
    </Modal>
  );
};

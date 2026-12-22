import type { DeckList } from '@gwent/engine';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '@/shared/ui/Modal';
import { AccountForm, AccountGate } from '@/features/account';
import { SaveDeckForm } from './SaveDeckForm';
import { ServerDeckList } from './ServerDeckList';

interface ServerDecksModalProps {
  current: DeckList;
  onLoad: (deck: DeckList) => void;
  onClose: () => void;
}

export const ServerDecksModal = ({ current, onLoad, onClose }: ServerDecksModalProps) => {
  const { t: translate } = useTranslation();
  const [message, setMessage] = useState<string | null>(null);

  const offline = (
    <p className="max-w-[34cqw] text-center text-body">{translate('server.offline')}</p>
  );

  return (
    <Modal title={translate('server.title')} onClose={onClose}>
      <AccountGate signedOut={<AccountForm />} offline={offline}>
        {(profile) => (
          <div className="flex w-[40cqw] flex-col gap-[0.8cqw] text-body">
            <p className="text-tan">{translate('server.playingAs', { name: profile.name })}</p>
            <SaveDeckForm deck={current} onResult={setMessage} />
            <ServerDeckList
              onLoad={(deck) => {
                onLoad(deck);
                setMessage(translate('server.loaded'));
              }}
            />
            {message && <p role="status">{message}</p>}
          </div>
        )}
      </AccountGate>
    </Modal>
  );
};

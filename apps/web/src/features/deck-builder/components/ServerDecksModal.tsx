import type { DeckList } from '@gwent/engine';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LoadingState } from '@/shared/ui/LoadingState';
import { Modal } from '@/shared/ui/Modal';
import { useAccount } from '../api/queries';
import { AccountForm } from './AccountForm';
import { SaveDeckForm } from './SaveDeckForm';
import { ServerDeckList } from './ServerDeckList';

interface ServerDecksModalProps {
  current: DeckList;
  onLoad: (deck: DeckList) => void;
  onClose: () => void;
}

export const ServerDecksModal = ({ current, onLoad, onClose }: ServerDecksModalProps) => {
  const { t: translate } = useTranslation();
  const { online, checking, failed, profile } = useAccount();
  const [message, setMessage] = useState<string | null>(null);

  const body = () => {
    if (checking) return <LoadingState />;
    if (!online)
      return <p className="max-w-[34cqw] text-center text-body">{translate('server.offline')}</p>;
    if (failed)
      return (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      );
    if (!profile) return <AccountForm />;
    return (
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
    );
  };

  return (
    <Modal title={translate('server.title')} onClose={onClose}>
      {body()}
    </Modal>
  );
};

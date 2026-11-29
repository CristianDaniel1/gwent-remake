import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

interface ExitConfirmModalProps {
  onExit: () => void;
  onResume: () => void;
}

export const ExitConfirmModal = ({ onExit, onResume }: ExitConfirmModalProps) => {
  const { t: translate } = useTranslation();
  const { t: translateGame } = useTranslation('game');
  return (
    <Modal
      title={translate('match.exit')}
      onClose={onResume}
      footer={
        <>
          <Button onClick={onResume}>{translateGame('game.resume')}</Button>
          <Button variant="danger" onClick={onExit}>
            {translateGame('game.exit')}
          </Button>
        </>
      }
    >
      <p className="text-body-lg text-parchment-dark">{translateGame('game.quitBody')}</p>
    </Modal>
  );
};

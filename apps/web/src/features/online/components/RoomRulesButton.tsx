import { SlidersHorizontal } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { MutatorPicker } from '@/shared/ui/MutatorPicker';

interface RoomRulesButtonProps {
  mutators: readonly string[];
  disabled: boolean;
  onChange: (mutators: string[]) => void;
}

export const RoomRulesButton = ({ mutators, disabled, onChange }: RoomRulesButtonProps) => {
  const { t: translate } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="flex cursor-pointer items-center gap-[0.3cqw] text-[1cqw] text-parchment underline-offset-2 hover:text-gold hover:underline disabled:opacity-40"
      >
        <SlidersHorizontal aria-hidden className="size-[1cqw]" />
        {translate('online.roomRules')}
        {!!mutators.length && ` · ${translate('matchOptions.rules', { count: mutators.length })}`}
      </button>
      <AnimatePresence>
        {open && (
          <Modal
            key="room-rules"
            title={translate('online.roomRules')}
            footer={<Button onClick={() => setOpen(false)}>{translate('match.close')}</Button>}
          >
            <MutatorPicker
              value={mutators}
              hint={translate('online.roomRulesHint')}
              onChange={onChange}
            />
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
};

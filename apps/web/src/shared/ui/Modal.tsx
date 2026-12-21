import { m, useIsPresent } from 'motion/react';
import { useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { MODAL_PANEL_ENTER } from '../constants/motion';
import { useDialogEscape } from '../hooks/useDialogEscape';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useStageElement } from '../hooks/useStageElement';
import { CloseButton } from './CloseButton';

interface ModalProps {
  title: string;
  children?: ReactNode;
  footer?: ReactNode;
  /** Closes the dialog from the X, Escape or a click outside; without it the dialog stays until an action. */
  onClose?: () => void;
}

export const Modal = ({ title, children, footer, onClose }: ModalProps) => {
  const titleId = useId();
  const isPresent = useIsPresent();
  const stage = useStageElement();
  const dialogRef = useRef<HTMLDivElement>(null);
  const pressedBackdrop = useRef(false);
  useDialogFocus(dialogRef);
  useDialogEscape(dialogRef, isPresent, onClose);

  const overlay = (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      inert={!isPresent}
      aria-hidden={!isPresent}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (onClose && pressedBackdrop.current && event.target === event.currentTarget) onClose();
      }}
      className="modal-backdrop"
    >
      <m.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        {...MODAL_PANEL_ENTER}
        className="modal-panel"
      >
        {onClose && (
          <CloseButton onClick={onClose} className="absolute top-[0.8cqw] right-[0.8cqw]" />
        )}
        <h2 id={titleId} className="overlay-title px-[2cqw] text-center">
          {title}
        </h2>
        {children && (
          <div className="flex min-h-0 max-w-full flex-wrap justify-center gap-[1.2cqw] overflow-x-hidden overflow-y-auto px-[0.6cqw] py-[0.2cqw] *:max-w-full upright:w-full">
            {children}
          </div>
        )}
        {footer && <div className="modal-footer">{footer}</div>}
      </m.div>
    </m.div>
  );
  return stage ? createPortal(overlay, stage) : overlay;
};

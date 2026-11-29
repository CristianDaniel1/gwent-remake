import { m, useIsPresent } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useStageElement } from '../hooks/useStageElement';

interface ModalProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export const Modal = ({ title, children, footer }: ModalProps) => {
  const titleId = useId();
  const isPresent = useIsPresent();
  const stage = useStageElement();
  const overlay = (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      inert={!isPresent}
      aria-hidden={!isPresent}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/90"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[90%] w-full flex-col items-center gap-[1.6cqw] px-[4cqw]"
      >
        <h2 id={titleId} className="overlay-title">
          {title}
        </h2>
        <div className="flex max-w-full flex-wrap justify-center gap-[1.2cqw] overflow-y-auto">
          {children}
        </div>
        {footer && <div className="flex gap-[0.8cqw]">{footer}</div>}
      </div>
    </m.div>
  );
  return stage ? createPortal(overlay, stage) : overlay;
};

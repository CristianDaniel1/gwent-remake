import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';

export const MenuTitle = () => {
  const { t: translate } = useTranslation();
  return (
    <m.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="flex flex-col items-center"
    >
      <h1 className="menu-title">{translate('title')}</h1>
      <p className="flex items-center gap-[1cqw] text-[1.2cqw] tracking-[0.6em] text-parchment/75 uppercase">
        <span aria-hidden className="h-px w-[5cqw] bg-gradient-to-r from-transparent to-gold/70" />
        {translate('menu.subtitle')}
        <span aria-hidden className="h-px w-[5cqw] bg-gradient-to-l from-transparent to-gold/70" />
      </p>
    </m.header>
  );
};

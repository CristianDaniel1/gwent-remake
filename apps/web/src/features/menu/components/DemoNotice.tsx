import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';

export const DemoNotice = () => {
  const { t: translate } = useTranslation();
  return (
    <m.aside
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6, ease: 'easeOut' }}
      aria-label={translate('demo.badge')}
      className="absolute inset-x-0 bottom-[2.4cqw] flex justify-center upright:px-[1cqw]"
    >
      <p className="demo-notice">
        <span className="demo-notice-badge">{translate('demo.badge')}</span>
        {translate('demo.notice')}
      </p>
    </m.aside>
  );
};

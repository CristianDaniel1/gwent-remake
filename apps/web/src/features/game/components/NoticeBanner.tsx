import { AnimatePresence, m } from 'motion/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '@/features/settings';
import { assets } from '@/shared/lib/assets';
import { prefersReducedMotion } from '@/shared/lib/motion';
import { translateKey } from '@/shared/i18n/translate-key';
import { box } from '../lib/layout';
import { useBoardLayout } from '../hooks/useBoardLayout';
import { COIN_FLIP_SECONDS, COIN_NOTICE_MS, NOTICE_MS } from '../constants/timings';
import { COIN_TOSS_FACES } from '../data/notices';
import { useGameStore } from '../store/game.store';
import { CoinFlip } from './CoinFlip';

export const NoticeBanner = () => {
  const { areas } = useBoardLayout();
  const { t: translate } = useTranslation('game');
  const notice = useGameStore((store) => store.notices[0]);
  const dismiss = useGameStore((store) => store.dismissNotice);
  const enabled = useSettingsStore((store) => store.notifications);

  const coin = notice ? COIN_TOSS_FACES[notice.key] : undefined;
  const flips = !!coin && !prefersReducedMotion();

  useEffect(() => {
    if (!notice) return;
    const shownMs = flips ? COIN_NOTICE_MS : NOTICE_MS;
    const timer = setTimeout(dismiss, enabled ? shownMs : 0);
    return () => clearTimeout(timer);
  }, [notice, dismiss, enabled, flips]);

  return (
    <div style={box(areas.notification)} className="pointer-events-none z-40">
      <AnimatePresence mode="wait">
        {notice && (
          <m.div
            key={`${notice.key}-${notice.icon}`}
            role="status"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={dismiss}
            className="pointer-events-auto absolute inset-x-0 top-1/2 flex min-h-full -translate-y-1/2 items-center justify-center bg-[linear-gradient(90deg,transparent,rgba(10,10,10,0.9)_15%,rgba(10,10,10,0.9)_85%,transparent)] py-[0.8cqw]"
          >
            {flips && coin ? (
              <CoinFlip faces={coin} />
            ) : (
              <m.div
                aria-hidden
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.05 }}
                className="-my-[6cqw] size-[18.9cqw] shrink-0 bg-contain bg-center bg-no-repeat upright:-my-[2cqw] upright:size-[10cqw]"
                style={{ backgroundImage: `url(${assets.icon(notice.icon)})` }}
              />
            )}
            <m.p
              initial={{ x: '-1cqw', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.35, delay: flips ? COIN_FLIP_SECONDS : 0.1 }}
              className="max-w-[50%] font-display text-[2.4cqw] leading-tight font-medium text-balance text-gold-light [text-shadow:0_0_0.5cqw_black] upright:text-[1.8cqw]"
            >
              {translateKey(translate, `notif.${notice.key}`)}
            </m.p>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
};

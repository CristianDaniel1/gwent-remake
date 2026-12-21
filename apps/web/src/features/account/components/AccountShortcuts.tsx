import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ACCOUNT_SHORTCUTS } from '../data/account';

export const AccountShortcuts = () => {
  const { t: translate } = useTranslation();
  return (
    <nav
      aria-label={translate('account.shortcuts')}
      className="flex gap-[1.4cqw] upright:flex-col upright:gap-[0.8cqw]"
    >
      {ACCOUNT_SHORTCUTS.map(({ path, label, icon: Icon }) => (
        <Link key={path} to={path} className="account-shortcut group">
          <Icon aria-hidden className="size-[1.6cqw] text-gold-light" />
          <span className="flex-1">{translate(label)}</span>
          <ChevronRight
            aria-hidden
            className="size-[1cqw] text-tan/60 transition-transform group-hover:translate-x-[0.2cqw]"
          />
        </Link>
      ))}
    </nav>
  );
};

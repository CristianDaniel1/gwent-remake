import type { Profile } from '@gwent/shared';
import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLogout } from '../api/account';
import { AccountShortcuts } from './AccountShortcuts';

interface AccountStatusProps {
  profile: Profile;
  /** Summary of the account's progress, shown under the name. */
  stats?: ReactNode;
}

export const AccountStatus = ({ profile, stats }: AccountStatusProps) => {
  const { t: translate, i18n } = useTranslation();
  const logout = useLogout();
  const since = new Intl.DateTimeFormat(i18n.resolvedLanguage, { dateStyle: 'long' }).format(
    new Date(profile.createdAt),
  );

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-[2cqw]">
      <div className="flex flex-col items-center gap-[0.6cqw]">
        <span aria-hidden className="account-crest">
          <span className="account-crest-letter">{profile.name.charAt(0)}</span>
        </span>
        <h2 className="mt-[1cqw] font-display text-[2.6cqw] leading-none text-parchment">
          {profile.name}
        </h2>
        <p className="text-body text-tan">
          @{profile.username} · {translate('account.memberSince', { date: since })}
        </p>
      </div>
      {stats}
      <AccountShortcuts />
      <button
        type="button"
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
        className="flex cursor-pointer items-center gap-[0.4cqw] text-body text-tan hover:text-danger-light disabled:cursor-not-allowed disabled:opacity-50"
      >
        <LogOut aria-hidden className="size-[1cqw]" />
        {translate('account.signOut')}
      </button>
      {logout.isError && (
        <p role="alert" className="text-danger-light">
          {translate('server.error')}
        </p>
      )}
    </div>
  );
};

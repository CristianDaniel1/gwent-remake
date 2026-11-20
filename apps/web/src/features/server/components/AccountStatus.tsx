import type { Profile } from '@gwent/shared';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { useLogout } from '../api/queries';

interface AccountStatusProps {
  profile: Profile;
}

export const AccountStatus = ({ profile }: AccountStatusProps) => {
  const { t: translate } = useTranslation();
  const logout = useLogout();

  return (
    <div className="flex flex-col items-center gap-[0.8cqw] text-[1.1cqw]">
      <p>{translate('account.signedInAs', { name: profile.name })}</p>
      <Button disabled={logout.isPending} onClick={() => logout.mutate()}>
        {translate('account.signOut')}
      </Button>
      {logout.isError && (
        <p role="alert" className="text-red-300">
          {translate('server.error')}
        </p>
      )}
    </div>
  );
};

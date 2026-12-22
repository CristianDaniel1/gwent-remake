import type { Profile } from '@gwent/shared';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { LoadingState } from '@/shared/ui/LoadingState';
import { useAccount } from '../api/account';
import { ServerOffline } from './ServerOffline';

interface AccountGateProps {
  signedOut: ReactNode;
  offline?: ReactNode;
  children: (profile: Profile) => ReactNode;
}

export const AccountGate = ({ signedOut, offline, children }: AccountGateProps) => {
  const { t: translate } = useTranslation();
  const { online, checking, failed, profile } = useAccount();

  if (checking) return <LoadingState />;
  if (!online) return offline ?? <ServerOffline message={translate('server.offline')} />;
  if (failed) return <ErrorMessage />;
  return profile ? children(profile) : signedOut;
};

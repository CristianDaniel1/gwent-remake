import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AccountForm, AccountGate } from '@/features/account';
import { ROUTES } from '@/shared/constants/routes';
import { PAGE_LIST_LAYOUT, PAGE_LIST_SHADE } from '@/shared/constants/styles';
import { PageHeader } from '@/shared/ui/PageHeader';
import { PageLayout } from '@/shared/ui/PageLayout';
import { CollectionContent } from './components/CollectionContent';

export const CollectionPage = () => {
  const { t: translate } = useTranslation();
  const navigate = useNavigate();
  const signedOut = (
    <>
      <p>{translate('collection.needAccount')}</p>
      <AccountForm />
    </>
  );

  return (
    <PageLayout scene="history" shadeClassName={PAGE_LIST_SHADE} className={PAGE_LIST_LAYOUT}>
      <PageHeader
        onBack={() => void navigate(ROUTES.onlineMenu)}
        title={translate('collection.title')}
      />
      <AccountGate signedOut={signedOut}>{() => <CollectionContent />}</AccountGate>
    </PageLayout>
  );
};

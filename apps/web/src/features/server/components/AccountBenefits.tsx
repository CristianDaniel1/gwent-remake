import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { ACCOUNT_BENEFITS } from '../data/account';

export const AccountBenefits = () => {
  const { t: translate } = useTranslation();
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="flex w-[26cqw] flex-col gap-[1.2cqw]">
      <h2 id={titleId} className="text-[0.95cqw] tracking-[0.2em] text-tan uppercase">
        {translate('account.benefitsTitle')}
      </h2>
      <ul className="flex flex-col gap-[0.9cqw]">
        {ACCOUNT_BENEFITS.map(({ key, icon: Icon }) => (
          <li
            key={key}
            className="flex items-center gap-[0.9cqw] text-[1.1cqw] text-parchment-dark"
          >
            <span className="account-benefit-icon">
              <Icon aria-hidden className="size-[1.1cqw]" />
            </span>
            {translate(`account.benefits.${key}`)}
          </li>
        ))}
      </ul>
      <p className="text-[0.95cqw] text-tan/80 italic">{translate('account.optional')}</p>
    </section>
  );
};

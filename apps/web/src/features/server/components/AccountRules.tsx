import { PASSWORD_MIN_LENGTH } from '@gwent/shared';
import { Check, Circle, TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { accountRules } from '../lib/account-rules';

interface AccountRulesProps {
  id: string;
  username: string;
  password: string;
}

export const AccountRules = ({ id, username, password }: AccountRulesProps) => {
  const { t: translate } = useTranslation();
  const labels = {
    username: translate('account.ruleUsername'),
    password: translate('account.rulePassword', { count: PASSWORD_MIN_LENGTH }),
  };

  return (
    <div id={id} className="flex flex-col gap-[0.4cqw] text-[0.85cqw]">
      <ul className="flex flex-col gap-[0.25cqw]">
        {accountRules(username.trim(), password).map((rule) => {
          const Icon = rule.isMet ? Check : Circle;
          return (
            <li
              key={rule.key}
              className={cn(
                'flex items-center gap-[0.4cqw] transition-colors',
                rule.isMet ? 'text-gold-light' : 'text-tan/70',
              )}
            >
              <Icon aria-hidden className="size-[0.9cqw] shrink-0" />
              {labels[rule.key]}
            </li>
          );
        })}
      </ul>
      <p className="flex items-start gap-[0.4cqw] text-tan">
        <TriangleAlert aria-hidden className="mt-[0.1cqw] size-[0.9cqw] shrink-0 text-gold" />
        {translate('account.noRecovery')}
      </p>
    </div>
  );
};

import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { AccountField } from './AccountField';

type PasswordFieldProps = Omit<ComponentProps<typeof AccountField>, 'icon' | 'action' | 'type'>;

export const PasswordField = (props: PasswordFieldProps) => {
  const { t: translate } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <AccountField
      {...props}
      type={isVisible ? 'text' : 'password'}
      icon={Lock}
      action={
        <button
          type="button"
          aria-label={translate(isVisible ? 'account.hidePassword' : 'account.showPassword')}
          aria-pressed={isVisible}
          onClick={() => setIsVisible((current) => !current)}
          className="cursor-pointer text-tan/70 outline-none hover:text-gold-light focus-visible:text-gold-light"
        >
          <Icon aria-hidden className="size-[1.1cqw]" />
        </button>
      }
    />
  );
};

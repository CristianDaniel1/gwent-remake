import { useId, type ReactNode } from 'react';

interface SettingsSectionProps {
  title: string;
  children: ReactNode;
}

export const SettingsSection = ({ title, children }: SettingsSectionProps) => {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="flex w-full flex-col gap-[0.9cqw]">
      <h3 id={titleId} className="option-title">
        {title}
      </h3>
      {children}
    </section>
  );
};

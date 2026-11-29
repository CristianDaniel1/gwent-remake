import { useId, type ReactNode } from 'react';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}

export const Toggle = ({ checked, onChange, children }: ToggleProps) => {
  const id = useId();
  return (
    <label htmlFor={id} className="settings-row cursor-pointer">
      {children}
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="switch"
      />
    </label>
  );
};

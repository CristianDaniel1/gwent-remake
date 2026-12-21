import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { DECK_PANELS } from '../data/panels';
import type { DeckPanel } from '../interfaces/panels';

interface DeckPanelTabsProps {
  current: DeckPanel;
  onChange: (panel: DeckPanel) => void;
}

export const DeckPanelTabs = ({ current, onChange }: DeckPanelTabsProps) => {
  const { t: translate } = useTranslation();

  return (
    <div
      role="group"
      aria-label={translate('deckBuilder.panels.label')}
      className="hidden justify-center gap-[2.4cqw] upright:flex"
    >
      {DECK_PANELS.map((panel) => (
        <button
          key={panel}
          type="button"
          aria-pressed={panel === current}
          onClick={() => onChange(panel)}
          className={cn('page-tab', panel === current && 'page-tab-active')}
        >
          {translate(`deckBuilder.panels.${panel}`)}
        </button>
      ))}
    </div>
  );
};

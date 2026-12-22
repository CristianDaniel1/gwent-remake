import { collectionIssues, validateDeck, type DeckList } from '@gwent/engine';
import { Server } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { sfx } from '@/shared/audio/audio-manager';
import { assets } from '@/shared/lib/assets';
import { cn } from '@/shared/lib/cn';
import { IS_DEMO } from '@/shared/config/env';
import { HeaderAction } from '@/shared/ui/HeaderAction';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Stage } from '@/shared/ui/Stage';
import { ROUTES } from '@/shared/constants/routes';
import { CampaignDeckNote } from './components/CampaignDeckNote';
import { CardPanel } from './components/CardPanel';
import { DeckActions } from './components/DeckActions';
import { DeckPanelTabs } from './components/DeckPanelTabs';
import { DeckSummary } from './components/DeckSummary';
import { FactionHeader } from './components/FactionHeader';
import { OpponentPicker } from './components/OpponentPicker';
import { ServerDecksModal } from './components/ServerDecksModal';
import { useCampaignOpponentParam } from './hooks/useCampaignOpponentParam';
import { useCardPool } from './hooks/useCardPool';
import { useDeckPool } from './hooks/useDeckPool';
import { useDeckFileReader } from './hooks/useDeckFileReader';
import { collectionCards, deckCards } from './lib/panel-cards';
import type { DeckPanel } from './interfaces/panels';
import { selectCurrentDeck, useDecksStore } from './store/decks.store';

export const DeckBuilderPage = () => {
  const { t: translate } = useTranslation();
  const { t: translateGame } = useTranslation('game');
  const navigate = useNavigate();
  const deck = useDecksStore(selectCurrentDeck);
  const opponent = useDecksStore((store) => store.opponent);
  const { setFaction, setLeader, addCard, removeCard, importDeck, setOpponent } = useDecksStore(
    useShallow((store) => ({
      setFaction: store.setFaction,
      setLeader: store.setLeader,
      addCard: store.addCard,
      removeCard: store.removeCard,
      importDeck: store.importDeck,
      setOpponent: store.setOpponent,
    })),
  );
  const { message, setMessage, readDeck } = useDeckFileReader();
  const [panel, setPanel] = useState<DeckPanel>('match');
  const [serverOpen, setServerOpen] = useState(false);
  const campaignOpponent = useCampaignOpponentParam();
  const { owned, hasAccount, usesCollection, loading } = useCardPool(!!campaignOpponent);
  useDeckPool(usesCollection, owned);
  const ownsDeck = !owned || !collectionIssues(deck, owned).length;
  useEffect(() => sfx.play('menu_opening'), []);

  const importOwnDeck = (text: string) => {
    const imported = readDeck(text);
    if (!imported) return;
    importDeck(imported);
    setMessage(translate('deckBuilder.imported'));
  };

  const loadDeckCode = (loaded: DeckList) => {
    importDeck(loaded);
    setMessage(translate('deckBuilder.imported'));
  };

  const importOpponentDeck = (text: string) => {
    const custom = readDeck(text);
    if (!custom) return;
    if (validateDeck(custom).length) setMessage(translate('deckBuilder.opponentInvalid'));
    else setOpponent({ kind: 'custom', deck: custom });
  };

  return (
    <Stage background={assets.board()}>
      <div className="absolute inset-0 grid grid-cols-[1fr_0.55fr_1fr] grid-rows-[auto_1fr] gap-x-[2cqw] gap-y-[1cqw] bg-black/80 px-[6cqw] pt-[1.5cqw] pb-[1.2cqw] upright:grid-cols-1 upright:grid-rows-[auto_auto_1fr] upright:px-[1.2cqw]">
        <PageHeader
          onBack={() => void navigate(campaignOpponent ? ROUTES.campaign : ROUTES.menu)}
          {...(campaignOpponent && { backLabel: translate('campaign.back') })}
          {...(!IS_DEMO && {
            action: (
              <HeaderAction
                icon={Server}
                label={translate('server.button')}
                onClick={() => setServerOpen(true)}
              />
            ),
          })}
        />

        <div className="col-span-3 upright:col-span-1">
          <FactionHeader deck={deck} onFaction={setFaction} />
          {message && (
            <p role="status" className="mt-[0.4cqw] text-center text-body text-gold-light">
              {message}
            </p>
          )}
        </div>

        <DeckPanelTabs current={panel} onChange={setPanel} />

        <CardPanel
          className={cn(panel !== 'collection' && 'upright:hidden')}
          title={translateGame('deck.cardCollection')}
          cards={loading ? [] : collectionCards(deck, owned)}
          actionLabel={(name) => translate('deckBuilder.addCard', { card: name })}
          onCardClick={(def) => {
            sfx.play('ui_card_bank');
            addCard(def.id);
          }}
        />

        <div
          className={cn(
            'flex min-h-0 flex-col items-center justify-center gap-[1.2cqw] overflow-y-auto upright:justify-start upright:px-[2cqw]',
            panel !== 'match' && 'upright:hidden',
          )}
        >
          {campaignOpponent && (
            <CampaignDeckNote opponentId={campaignOpponent} hasAccount={hasAccount} />
          )}
          <DeckSummary
            deck={deck}
            onLeader={setLeader}
            owned={owned}
            {...(campaignOpponent && { startLabel: translate('campaign.challenge') })}
            onStart={() => {
              if (validateDeck(deck).length || !ownsDeck) return;
              void navigate(
                campaignOpponent ? ROUTES.campaignMatch(campaignOpponent) : ROUTES.game,
              );
            }}
          />
          {!campaignOpponent && (
            <OpponentPicker
              opponent={opponent}
              onUpload={importOpponentDeck}
              onRandom={() => setOpponent({ kind: 'random' })}
            />
          )}
        </div>

        <CardPanel
          className={cn(panel !== 'deck' && 'upright:hidden')}
          title={translateGame('deck.cardsInDeck')}
          actions={<DeckActions deck={deck} onImport={importOwnDeck} onLoadCode={loadDeckCode} />}
          cards={deckCards(deck)}
          actionLabel={(name) => translate('deckBuilder.removeCard', { card: name })}
          onCardClick={(def) => {
            sfx.play('ui_card_bank');
            removeCard(def.id);
          }}
        />
      </div>
      <AnimatePresence>
        {serverOpen && (
          <ServerDecksModal
            current={deck}
            onLoad={importDeck}
            onClose={() => setServerOpen(false)}
          />
        )}
      </AnimatePresence>
    </Stage>
  );
};

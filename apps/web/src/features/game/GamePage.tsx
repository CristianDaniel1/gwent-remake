import { getMutator } from '@gwent/engine';
import { useNavigate, useSearchParams } from 'react-router';
import { matchDecks } from '@/features/deck-builder';
import { useSettingsStore } from '@/features/settings';
import { ROUTES } from '@/shared/constants/routes';
import { Board } from './components/Board';
import { useLocalMatch } from './hooks/useLocalMatch';
import { toReplayFile } from './lib/replay';
import { randomSeed } from './lib/setup';
import { useGameStore } from './store/game.store';

const seedFrom = (params: URLSearchParams): number => {
  const raw = params.get('seed');
  const value = raw ? Number(raw) : NaN;
  return Number.isInteger(value) && value >= 0 ? value >>> 0 : randomSeed();
};

export const GamePage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const startMatch = useGameStore((store) => store.startMatch);

  const startWithSeed = (seed: number) => {
    const decks = matchDecks(seed);
    if (!decks) return void navigate(ROUTES.deckBuilder, { replace: true });
    const { botDifficulty: difficulty, mutators: saved } = useSettingsStore.getState();
    const mutators = saved.filter((id) => getMutator(id));
    startMatch({ seed, decks, difficulty, mutators });
  };
  const { match, restart } = useLocalMatch({
    start: () => startWithSeed(seedFrom(params)),
    restartKey: params,
  });

  if (!match) return null;
  const setup = match.origin.kind === 'setup' ? match.origin.setup : null;

  return (
    <Board
      match={match}
      onPlayAgain={() => restart(() => startWithSeed(randomSeed()))}
      onExit={() => void navigate(ROUTES.menu)}
      onWatchReplay={
        setup
          ? () => void navigate(ROUTES.localReplay(), { state: toReplayFile(setup, match) })
          : undefined
      }
    />
  );
};

// Achievements: goals measured over the facts of the matches an account played. Some ask for one
// match (goal 1), others count matches. Most of them give a leader that no deck starts with.
import { FACTIONS, type Faction } from '../model/card';
import type { MatchFacts } from './facts';

/** One achievement: how far an account is, and the leader it gives. */
export interface AchievementDef {
  id: string;
  /** Faction the achievement is about (shown next to it). */
  faction?: Faction;
  /** Leader card given when the achievement is unlocked. */
  reward?: number;
  /** Progress needed to unlock it. */
  goal: number;
  /** Progress over every match of the account (may pass the goal). */
  progress(matches: readonly MatchFacts[]): number;
}

/** Progress of one achievement. */
export interface AchievementProgress {
  id: string;
  /** Never above the goal. */
  progress: number;
  goal: number;
  unlocked: boolean;
}

/** Wins with a faction that unlock its veteran achievement. */
export const VETERAN_WINS = 5;
/** Points in one won round for the Northern Realms achievement. */
export const BIG_ROUND_POINTS = 80;
/** Round margin for the Monsters achievement. */
export const CRUSHING_MARGIN = 50;
/** Spies in one won match for the Nilfgaard achievement. */
export const SPY_MASTER_SPIES = 3;

/** Match rule that turns the leaders off: winning under it is not winning without the leader. */
const NO_LEADERS_MUTATOR = 'noLeaders';

type MatchTest = (match: MatchFacts) => boolean;

function countWhere(test: MatchTest) {
  return (matches: readonly MatchFacts[]) => matches.filter(test).length;
}

const isWin: MatchTest = (match) => match.result === 'win';

function winWith(faction: Faction, test: MatchTest = () => true): MatchTest {
  return (match) => isWin(match) && match.faction === faction && test(match);
}

const isFlawless: MatchTest = (match) => match.rounds.every((round) => round.result === 'win');
const lostFirstRound: MatchTest = (match) => match.rounds[0]?.result === 'loss';
/** The leader could be used (no rule turned it off) and was not. */
const withoutLeader: MatchTest = (match) =>
  !match.leaderUsed && !match.mutators.includes(NO_LEADERS_MUTATOR);

function hasRound(test: (round: MatchFacts['rounds'][number]) => boolean): MatchTest {
  return (match) => match.rounds.some((round) => round.result === 'win' && test(round));
}

function veteran(faction: Faction, reward: number): AchievementDef {
  return {
    id: `${faction}-veteran`,
    faction,
    reward,
    goal: VETERAN_WINS,
    progress: countWhere(winWith(faction)),
  };
}

function oneMatch(id: string, faction: Faction, reward: number, test: MatchTest): AchievementDef {
  return { id, faction, reward, goal: 1, progress: countWhere(winWith(faction, test)) };
}

/** Every achievement, in the order the achievements page lists them. */
export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'first-win', goal: 1, progress: countWhere(isWin) },
  {
    id: 'every-faction',
    goal: FACTIONS.length,
    progress: (matches) => new Set(matches.filter(isWin).map((match) => match.faction)).size,
  },
  {
    id: 'online-win',
    goal: 1,
    progress: countWhere((match) => isWin(match) && match.origin === 'online'),
  },
  {
    id: 'daily-win',
    goal: 1,
    progress: countWhere((match) => isWin(match) && match.origin === 'daily'),
  },
  veteran('realms', 22),
  oneMatch('realms-flawless', 'realms', 23, isFlawless),
  oneMatch(
    'realms-big-round',
    'realms',
    25,
    hasRound((round) => round.own >= BIG_ROUND_POINTS),
  ),
  oneMatch('realms-no-leader', 'realms', 26, withoutLeader),
  veteran('nilfgaard', 56),
  oneMatch('nilfgaard-spies', 'nilfgaard', 57, (match) => match.spiesPlayed >= SPY_MASTER_SPIES),
  oneMatch('nilfgaard-comeback', 'nilfgaard', 60, lostFirstRound),
  veteran('monsters', 95),
  oneMatch('monsters-flawless', 'monsters', 96, isFlawless),
  oneMatch(
    'monsters-crushing',
    'monsters',
    97,
    hasRound((round) => round.own - round.opponent >= CRUSHING_MARGIN),
  ),
  veteran('scoiatael', 139),
  oneMatch('scoiatael-comeback', 'scoiatael', 140, lostFirstRound),
  oneMatch('scoiatael-no-leader', 'scoiatael', 142, withoutLeader),
];

/** Finds an achievement by id. */
export function findAchievement(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((achievement) => achievement.id === id);
}

/**
 * Measures every achievement over the matches of an account.
 *
 * @param matches - Facts of every match the account played.
 * @returns The progress of each achievement, in the list order.
 */
export function achievementProgress(matches: readonly MatchFacts[]): AchievementProgress[] {
  return ACHIEVEMENTS.map(({ id, goal, progress }) => {
    const reached = Math.min(goal, progress(matches));
    return { id, progress: reached, goal, unlocked: reached >= goal };
  });
}

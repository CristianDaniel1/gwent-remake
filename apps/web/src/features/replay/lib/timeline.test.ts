import { getLegalActions } from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import { premadeDeck, TEST_DECKS } from '@/test/decks';
import { playBotMatch } from '@/test/match';
import { botSuggestion, buildTimeline, roundAt } from './timeline';

const decks = { ...TEST_DECKS, p2: premadeDeck(4) };

const recordedMatch = (seed: number) => {
  const { state, actions } = playBotMatch({ seed, decks });
  return { seed, decks, actions, final: state };
};

describe('buildTimeline', () => {
  it('rebuilds every state of the match and ends in the same final state', () => {
    const match = recordedMatch(3);
    const timeline = buildTimeline(match);
    expect(timeline.frames).toHaveLength(match.actions.length + 1);
    expect(timeline.frames.at(-1)?.state).toEqual(match.final);
    expect(timeline.frames[0]?.action).toBeNull();
    expect(timeline.frames[1]?.action).toEqual(match.actions[0]);
    expect(timeline.brokenAt).toBeNull();
  });

  it('marks where each round starts', () => {
    const timeline = buildTimeline(recordedMatch(3));
    expect(timeline.roundStarts.length).toBeGreaterThanOrEqual(2);
    expect(timeline.roundStarts).toEqual(
      [...timeline.roundStarts].sort((left, right) => left - right),
    );
    expect(roundAt(timeline, 0)).toBe(0);
    expect(roundAt(timeline, timeline.roundStarts[1]!)).toBe(2);
  });

  it('stops at the first illegal action of a corrupted replay', () => {
    const match = recordedMatch(3);
    const actions = [...match.actions];
    actions.splice(5, 0, { type: 'PASS', player: 'p1' });
    const timeline = buildTimeline({ ...match, actions });
    expect(timeline.brokenAt).toBe(5);
    expect(timeline.frames).toHaveLength(6);
  });
});

describe('botSuggestion', () => {
  it('suggests a legal move for the player about to act, the same one every time', () => {
    const timeline = buildTimeline(recordedMatch(4));
    const index = timeline.roundStarts[0]!;
    const { state } = timeline.frames[index]!;
    const player = state.currentPlayer!;
    const suggestion = botSuggestion(state, player, index);
    expect(getLegalActions(state, player)).toContainEqual(suggestion);
    expect(botSuggestion(state, player, index)).toEqual(suggestion);
  });
});

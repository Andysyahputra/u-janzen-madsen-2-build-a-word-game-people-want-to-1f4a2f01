// The screenshot scenes behind ?shot=start|play|end: each one plays the real
// rules forward from a fresh round with fixed words and a deterministic
// opponent (first word alphabetically), so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { themeById } from './words.js';
import { createRound, opponentReply, submitWord } from './state.js';
import { firstWordPick } from './opponent.js';

/** The flying theme, fixed for every screenshot so the chain is readable. */
const SHOT_THEME = 'fly';

/**
 * Set the app state to the named scene (start, play or end; any other name
 * is start) and return it. The play scene stops mid-round with the
 * feedback of a fresh valid word; the end scene plays on to a win.
 */
export function stageShot(name) {
  const theme = themeById(SHOT_THEME);
  if (name === 'play') {
    const round = createRound(theme);
    submitWord(round, 'dragon');
    opponentReply(round, firstWordPick);
    submitWord(round, 'kite');
    opponentReply(round, firstWordPick);
    round.secondsLeft = 74;
    return { screen: 'play', theme, round };
  }
  if (name === 'end') {
    const round = createRound(theme);
    const playerWords = ['dragon', 'kite', 'egret', 'raven', 'robin'];
    for (const word of playerWords) {
      submitWord(round, word);
      if (round.status !== 'playing') break;
      opponentReply(round, firstWordPick);
    }
    return { screen: 'end', theme, round };
  }
  return { screen: 'howto', theme, round: null };
}

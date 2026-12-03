// The rules of a Last Letter Standing round, as pure state changes: the
// chain, the score, the hearts, the timer and the win/loss conditions.
// Rendering and the timer loop live elsewhere; this file only decides.
import {
  cleanWord, isListedWord, lastLetter, firstLetter,
} from './words.js';
import { pickOpponentWord } from './opponent.js';

export const ROUND_SECONDS = 90;
export const WIN_POINTS = 10;
export const START_HEARTS = 3;
export const MIN_WORD_LENGTH = 3;
export const MAX_WORD_LENGTH = 10;
export const POINTS_PER_WORD = 1;
export const BONUS_PER_NEW_WORD = 1;

/** A fresh round: the theme, its starter word as the first link, 3 hearts, 90 seconds. */
export function createRound(theme) {
  return {
    screen: 'play',
    theme,
    chain: [{ word: theme.starter, by: 'game' }],
    used: new Set([theme.starter]),
    score: 0,
    hearts: START_HEARTS,
    secondsLeft: ROUND_SECONDS,
    status: 'playing',
    opponentThinking: false,
    feedback: `Round started! The theme is ${theme.name}. Your word must start with ${lastLetter(theme.starter)}.`,
    endReason: '',
  };
}

/** The letter the next word must start with: the chain's newest word's last letter. */
export function requiredLetter(round) {
  return lastLetter(round.chain[round.chain.length - 1].word);
}

/** The end of a round: its screen, status and the one-line reason why it ended. */
function endRound(round, status, endReason) {
  round.status = status;
  round.screen = 'end';
  round.opponentThinking = false;
  round.endReason = endReason;
  return round;
}

/** Why the round ended in a win, naming the hearts the player kept. */
function winReason(round) {
  const kept = round.hearts === 1 ? '1 heart' : `${round.hearts} hearts`;
  return `${WIN_POINTS} points reached with ${kept} left.`;
}

/** Why the round ended in a loss, naming the score the player stopped at. */
function heartsReason(round) {
  return `Out of hearts — the chain ends at ${round.score} points.`;
}

/** Why the round ended when the clock ran out, naming the score the player stopped at. */
function timeReason(round) {
  return `Time's up — ${round.score} points, short of ${WIN_POINTS}.`;
}

/**
 * The player's submitted word, judged against the chain and the theme.
 * A valid word adds a link and 2 points (1 point plus a 1-point bonus for a
 * word not used earlier in the round), then hands the turn to the opponent.
 * Anything invalid costs 1 heart and leaves the chain unchanged.
 */
export function submitWord(round, rawWord) {
  if (round.status !== 'playing' || round.opponentThinking) return round;
  const word = cleanWord(rawWord);
  const letter = requiredLetter(round);
  const invalid = (message) => {
    round.hearts -= 1;
    round.feedback = message;
    if (round.hearts <= 0) endRound(round, 'lost', heartsReason(round));
    return round;
  };
  if (!/^[a-z]+$/.test(word)) return invalid(`"${String(rawWord).trim().toUpperCase() || '?'}" is not a word — use letters only. Lose 1 heart.`);
  if (word.length < MIN_WORD_LENGTH || word.length > MAX_WORD_LENGTH) {
    return invalid(`"${word.toUpperCase()}" is ${word.length} letters — words are ${MIN_WORD_LENGTH}–${MAX_WORD_LENGTH} letters. Lose 1 heart.`);
  }
  if (firstLetter(word) !== letter) {
    return invalid(`"${word.toUpperCase()}" must start with ${letter}, the last letter of ${round.chain[round.chain.length - 1].word.toUpperCase()}. Lose 1 heart.`);
  }
  if (!isListedWord(round.theme, word)) {
    return invalid(`"${word.toUpperCase()}" is not in the ${round.theme.name.toLowerCase()} word list. Lose 1 heart.`);
  }
  if (round.used.has(word)) {
    return invalid(`"${word.toUpperCase()}" was already used in this round. Lose 1 heart.`);
  }
  round.chain.push({ word, by: 'player' });
  round.used.add(word);
  round.score += POINTS_PER_WORD + BONUS_PER_NEW_WORD;
  round.feedback = `${word.toUpperCase()} fits! +${POINTS_PER_WORD + BONUS_PER_NEW_WORD} — opponent's turn.`;
  if (round.score >= WIN_POINTS) return endRound(round, 'won', winReason(round));
  round.opponentThinking = true;
  return round;
}

/** The player's pass: costs 1 heart, then hands the turn to the opponent. */
export function passTurn(round) {
  if (round.status !== 'playing' || round.opponentThinking) return round;
  round.hearts -= 1;
  if (round.hearts <= 0) {
    round.feedback = 'You passed — out of hearts.';
    return endRound(round, 'lost', heartsReason(round));
  }
  round.feedback = 'You passed — lose 1 heart. Opponent\'s turn.';
  round.opponentThinking = true;
  return round;
}

/**
 * The opponent's reply, after the player's valid word or pass: one valid
 * word from the theme's list, added to the shared chain. When the theme
 * holds no word for the required letter, the opponent passes instead.
 */
export function opponentReply(round, pickOne) {
  if (round.status !== 'playing' || !round.opponentThinking) return round;
  round.opponentThinking = false;
  const word = pickOpponentWord(round.theme, requiredLetter(round), round.used, pickOne);
  if (word === null) {
    round.feedback = 'The opponent has no word — your turn again.';
    return round;
  }
  round.chain.push({ word, by: 'opponent' });
  round.used.add(word);
  round.feedback = `Opponent plays ${word.toUpperCase()} — your turn! Next word must start with ${lastLetter(word)}.`;
  return round;
}

/** One second of the clock: at zero the round is lost unless already won. */
export function tickClock(round) {
  if (round.status !== 'playing') return round;
  round.secondsLeft -= 1;
  if (round.secondsLeft <= 0) {
    round.secondsLeft = 0;
    round.feedback = `Time's up — ${round.score} points, short of ${WIN_POINTS}.`;
    endRound(round, 'lost', timeReason(round));
  }
  return round;
}

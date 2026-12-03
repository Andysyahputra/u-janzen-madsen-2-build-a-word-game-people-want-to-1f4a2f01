// The opponent of Last Letter Standing: after the player's valid word or
// pass it adds one valid word from the same theme's list, following the
// same chain and theme rules, and scores nothing for the player.
import { unusedWordsStartingWith } from './words.js';

/**
 * The opponent's next word: an unused listed word starting with `letter`.
 * Picks at random in live play; a caller may pass its own picker (the
 * screenshots pass one that takes the first word, so the frame is fixed).
 * Falls back to any listed word with that letter, even a used one, so the
 * chain never stalls; null only when the theme holds no such word at all.
 */
export function pickOpponentWord(theme, letter, used, pickOne = defaultPick) {
  const fresh = unusedWordsStartingWith(theme, letter, used);
  if (fresh.length > 0) return pickOne(fresh);
  const any = theme.words.filter((word) => word.startsWith(letter.toLowerCase()));
  return any.length > 0 ? pickOne(any) : null;
}

/** A random element of a non-empty list. */
function defaultPick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** A deterministic picker: the first word, alphabetically, for fixed scenes. */
export function firstWordPick(list) {
  return [...list].sort()[0];
}

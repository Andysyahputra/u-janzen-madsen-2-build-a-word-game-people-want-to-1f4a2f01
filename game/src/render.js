// The screens of Last Letter Standing, as plain HTML strings: the how-to
// screen, the round in progress, and the end of a round. main.js binds the
// buttons and the word field after each render.
import { requiredLetter, WIN_POINTS } from './state.js';

const HEART_FULL = '♥';
const HEART_EMPTY = '♡';
const ARROW = ' → ';

/** The three hearts as filled and empty hearts, e.g. ♥♥♡. */
function heartsLine(hearts) {
  return HEART_FULL.repeat(hearts) + HEART_EMPTY.repeat(3 - hearts);
}

/** The shared chain as word chips, each marked who played it. */
function chainHtml(chain) {
  return chain
    .map((link) => `<span class="chip chip-${link.by}">${link.word.toUpperCase()}</span>`)
    .join(`<span class="chain-arrow" aria-hidden="true">${ARROW}</span>`);
}

/** The seconds left as M:SS, e.g. 1:30. */
function clockText(secondsLeft) {
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/** The how-to-play screen: title, theme, example chain, rules, controls, Start Round. */
export function howToHtml(theme) {
  return `
  <header class="hero">
    <h1>Last Letter Standing</h1>
    <p class="tagline">A fast word-chain duel. Every word starts with the last letter of the one before it — and must fit the theme.</p>
  </header>
  <section class="theme-card">
    <p class="theme-label">Next round&rsquo;s theme</p>
    <p class="theme-name">${theme.name}</p>
    <p class="theme-note">Starter word: <strong>${theme.starter.toUpperCase()}</strong></p>
  </section>
  <section class="example">
    <p class="section-label">Example chain</p>
    <p class="example-chain"><span class="chip chip-game">BIRD</span><span class="chain-arrow">${ARROW}</span><span class="chip chip-player">DRAGON</span><span class="chain-arrow">${ARROW}</span><span class="chip chip-opponent">NEST</span></p>
    <p>BIR<strong>D</strong> ends in <strong>D</strong>, so DRAGON starts with D. DRAGO<strong>N</strong> ends in N, so NEST starts with N. The letter keeps changing — that is the twist.</p>
  </section>
  <section class="rules">
    <div class="rule"><h2>The twist</h2><p>Each word must begin with the final letter of the previous word <em>and</em> fit the secret theme. Repeat a word, miss the theme, or run out of time and you lose a link.</p></div>
    <div class="rule"><h2>Words</h2><p>3–10 letters, from the game&rsquo;s word list. A valid word scores <strong>+2</strong> (1 point, plus 1 bonus for a word not used earlier in the round).</p></div>
    <div class="rule"><h2>Round</h2><p><strong>90 seconds</strong>, <strong>3 hearts</strong>. A wrong word costs 1 heart. Passing costs 1 heart. After your word or pass, the opponent adds a word to the same chain.</p></div>
    <div class="rule"><h2>Win &amp; lose</h2><p>Win by reaching <strong>${WIN_POINTS} points</strong> before time or hearts run out. Lose when all 3 hearts are gone, or the timer hits zero below ${WIN_POINTS} points.</p></div>
    <div class="rule"><h2>Keyboard</h2><p>Type a word, <strong>Enter</strong> to submit, <strong>Backspace</strong> to edit, <strong>Esc</strong> to clear, <strong>Tab</strong> to focus the word field.</p></div>
    <div class="rule"><h2>Mouse</h2><p>Click the word field to type, <strong>Submit</strong> to play a word, <strong>Pass</strong> to pass, and the buttons below to start or replay.</p></div>
  </section>
  <button id="start-round" class="big-button" type="button">Start Round</button>`;
}

/** The round in progress: theme, timer, score, hearts, chain, required letter, entry, feedback. */
export function playHtml(round) {
  const letter = requiredLetter(round);
  const disabled = round.opponentThinking ? 'disabled' : '';
  return `
  <header class="play-top">
    <div class="play-theme"><span class="section-label">Theme</span><strong>${round.theme.name}</strong></div>
    <div class="play-stat"><span class="section-label">Time</span><strong id="clock">${clockText(round.secondsLeft)}</strong></div>
    <div class="play-stat"><span class="section-label">Score</span><strong>${round.score} / ${WIN_POINTS}</strong></div>
    <div class="play-stat"><span class="section-label">Hearts</span><strong class="hearts" aria-label="${round.hearts} hearts left">${heartsLine(round.hearts)}</strong></div>
  </header>
  <section class="chain-box">
    <p class="section-label">The shared chain</p>
    <p class="chain">${chainHtml(round.chain)}</p>
    <p class="chain-key"><span class="chip chip-game">GAME</span> starter &nbsp;<span class="chip chip-player">YOU</span> &nbsp;<span class="chip chip-opponent">OPPONENT</span></p>
  </section>
  <section class="turn-box">
    <p class="required">Next word must start with <span class="required-letter">${letter}</span></p>
    <div class="entry-row">
      <label class="visually-hidden" for="word-field">Your word</label>
      <input id="word-field" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10" placeholder="Type a word…" ${disabled}>
      <button id="submit-word" class="button" type="button" ${disabled}>Submit</button>
      <button id="pass-turn" class="button button-quiet" type="button" ${disabled}>Pass (−1 ♥)</button>
    </div>
    <p class="hint">3–10 letters, in the ${round.theme.name.toLowerCase()} word list, not used before in this round.</p>
  </section>
  <p id="feedback" class="feedback" role="status" aria-live="polite">${round.feedback}</p>
  <button id="show-howto" class="link-button" type="button">How to Play</button>`;
}

/** The end of a round: win or loss, score, the reason, the final chain, Play Again. */
export function endHtml(round) {
  const won = round.status === 'won';
  return `
  <header class="hero">
    <h1>${won ? 'You win!' : 'Round over'}</h1>
    <p class="tagline">${round.endReason}</p>
  </header>
  <section class="result-box">
    <p class="result-score">Final score: <strong>${round.score} / ${WIN_POINTS}</strong></p>
    <p class="result-hearts">Hearts left: <strong class="hearts">${heartsLine(round.hearts)}</strong></p>
    <p class="result-theme">Theme: <strong>${round.theme.name}</strong></p>
  </section>
  <section class="chain-box">
    <p class="section-label">The final chain</p>
    <p class="chain">${chainHtml(round.chain)}</p>
  </section>
  <div class="end-buttons">
    <button id="play-again" class="big-button" type="button">Play Again</button>
    <button id="show-howto" class="button" type="button">How to Play</button>
  </div>`;
}

/** The screen for the current state: how-to, the round, or the end of it. A round whose status is no longer 'playing' shows its end screen. */
export function screenHtml(state) {
  if (state.round !== null && state.round.status !== 'playing') return endHtml(state.round);
  if (state.screen === 'play') return playHtml(state.round);
  return howToHtml(state.theme);
}

// The entrypoint of Last Letter Standing: the app state, the buttons and
// the keyboard, the 90-second clock, and the opponent's delayed reply.
// Rendering lives in render.js, the rules in state.js, the words in words.js.
import { pickTheme } from './words.js';
import {
  createRound, opponentReply, passTurn, submitWord, tickClock,
} from './state.js';
import { screenHtml } from './render.js';
import { stageShot } from './shots.js';

const app = document.getElementById('app');
const statusLine = document.getElementById('status');

/** The whole app state: the screen, the theme for the next round, the round itself. */
let state = { screen: 'howto', theme: pickTheme(), round: null };
let clockTimer = null;

/** The opponent's reply, a beat after the player's move, then a fresh render. */
function scheduleOpponentReply() {
  window.setTimeout(() => {
    if (state.round === null || state.screen !== 'play') return;
    opponentReply(state.round);
    render();
  }, 900);
}

/** Draw the current screen and bind its buttons and word field. */
function render() {
  app.innerHTML = screenHtml(state);
  const startButton = document.getElementById('start-round');
  if (startButton !== null) startButton.addEventListener('click', startRound);
  const againButton = document.getElementById('play-again');
  if (againButton !== null) againButton.addEventListener('click', startRound);
  const howtoButtons = document.querySelectorAll('#show-howto');
  howtoButtons.forEach((button) => button.addEventListener('click', showHowTo));
  const field = document.getElementById('word-field');
  if (field !== null) {
    field.addEventListener('keydown', onFieldKey);
    field.focus();
  }
  const submitButton = document.getElementById('submit-word');
  if (submitButton !== null) submitButton.addEventListener('click', submitFieldWord);
  const passButton = document.getElementById('pass-turn');
  if (passButton !== null) passButton.addEventListener('click', pass);
  if (statusLine !== null) {
    statusLine.textContent = state.screen === 'play' && state.round !== null
      ? state.round.feedback
      : state.screen === 'end' && state.round !== null
        ? `${state.round.status === 'won' ? 'You win. ' : 'Round over. '}${state.round.endReason}`
        : 'Last Letter Standing: how to play.';
  }
}

/** Start a fresh round with the shown theme, and start its clock. */
function startRound() {
  stopClock();
  state = { screen: 'play', theme: state.theme, round: createRound(state.theme) };
  render();
  clockTimer = window.setInterval(() => {
    if (state.round === null) return;
    tickClock(state.round);
    const clock = document.getElementById('clock');
    if (clock !== null) {
      const minutes = Math.floor(state.round.secondsLeft / 60);
      const seconds = state.round.secondsLeft % 60;
      clock.textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
    }
    if (state.round.status !== 'playing') {
      stopClock();
      render();
    }
  }, 1000);
}

/** Stop the round clock, if it is running. */
function stopClock() {
  if (clockTimer !== null) {
    window.clearInterval(clockTimer);
    clockTimer = null;
  }
}

/** Back to the how-to screen with a fresh theme for the next round. */
function showHowTo() {
  stopClock();
  state = { screen: 'howto', theme: pickTheme(), round: null };
  render();
}

/** Submit the word in the field, then let the opponent answer. */
function submitFieldWord() {
  const field = document.getElementById('word-field');
  if (field === null || state.round === null) return;
  const wasThinking = state.round.opponentThinking;
  submitWord(state.round, field.value);
  field.value = '';
  render();
  if (state.round.status === 'playing' && state.round.opponentThinking && !wasThinking) scheduleOpponentReply();
}

/** Pass the turn: costs a heart, then the opponent answers. */
function pass() {
  if (state.round === null) return;
  passTurn(state.round);
  render();
  if (state.round.status === 'playing' && state.round.opponentThinking) scheduleOpponentReply();
}

/** The word field's keys: Enter submits, Esc clears. */
function onFieldKey(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    submitFieldWord();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    event.target.value = '';
  }
}

/** A screenshot scene (?shot=start|play|end) renders once, with no clock. */
function startShotScene(name) {
  stopClock();
  state = stageShot(name);
  render();
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) startShotScene(shot);
else render();

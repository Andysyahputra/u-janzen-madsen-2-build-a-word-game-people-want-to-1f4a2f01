// The word lists for Last Letter Standing: four small curated themes.
// Every word is 3-10 letters, and for every letter a word can end on, the
// same theme holds at least one word that starts with that letter, so a
// chain can always continue. The opponent draws from these same lists.
export const THEMES = [
  {
    id: 'fly',
    name: 'Things that fly',
    starter: 'bird',
    words: [
      'albatross', 'avocet', 'bat', 'beetle', 'bird', 'condor', 'crane',
      'crow', 'dove', 'dragon', 'duck', 'eagle', 'egret', 'falcon', 'finch',
      'goose', 'gull', 'hawk', 'heron', 'hoopoe', 'hornet', 'kestrel',
      'kingfisher', 'kite', 'lark', 'loon', 'macaw', 'mosquito', 'moth',
      'nightjar', 'nighthawk', 'nuthatch', 'owl', 'parrot', 'pelican',
      'puffin', 'quail', 'raven', 'robin', 'rook', 'sparrow', 'starling',
      'stork', 'swan', 'swift', 'tanager', 'teal', 'tern', 'toucan',
      'vulture', 'warbler', 'wasp', 'woodpecker', 'wren',
    ],
  },
  {
    id: 'kitchen',
    name: 'Things in the kitchen',
    starter: 'oven',
    words: [
      'apron', 'blender', 'cup', 'egg', 'fork', 'garlic', 'grill', 'kettle',
      'knife', 'ladle', 'lemon', 'mug', 'napkin', 'noodle', 'nut', 'oven',
      'pan', 'pot', 'rack', 'rice', 'salt', 'spoon', 'sugar', 'toaster',
      'tongs', 'whisk', 'wok',
    ],
  },
  {
    id: 'animals',
    name: 'Animals',
    starter: 'tiger',
    words: [
      'ant', 'ape', 'armadillo', 'dog', 'dolphin', 'eagle', 'elephant',
      'frog', 'goat', 'gorilla', 'koala', 'lemur', 'leopard', 'lion',
      'narwhal', 'newt', 'otter', 'owl', 'raccoon', 'rat', 'rhino', 'tapir',
      'tiger', 'toad', 'turtle', 'wolf', 'yak',
    ],
  },
  {
    id: 'wear',
    name: 'Things you wear',
    starter: 'shirt',
    words: [
      'apron', 'earring', 'earmuff', 'fedora', 'fleece', 'glove', 'gown',
      'kilt', 'loafer', 'necklace', 'nightgown', 'overcoat', 'ring',
      'sandal', 'scarf', 'shirt', 'sock', 'trousers', 'tuxedo',
    ],
  },
];

/** The theme for a round: a random one in live play, the flying theme for screenshots. */
export function pickTheme(random = Math.random) {
  return THEMES[Math.floor(random() * THEMES.length)];
}

/** A theme by id, falling back to the first theme. */
export function themeById(id) {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}

/** The word as the player typed it, cleaned up: trimmed and lowercased. */
export function cleanWord(raw) {
  return String(raw ?? '').trim().toLowerCase();
}

/** Whether the word is in the theme's list. */
export function isListedWord(theme, word) {
  return theme.words.includes(word);
}

/** The last letter of a word, uppercased: the letter the next word must start with. */
export function lastLetter(word) {
  return word.slice(-1).toUpperCase();
}

/** The first letter of a word, uppercased. */
export function firstLetter(word) {
  return word.slice(0, 1).toUpperCase();
}

/** Every listed word that starts with `letter` and has not been used yet. */
export function unusedWordsStartingWith(theme, letter, used) {
  const wanted = letter.toLowerCase();
  return theme.words.filter((word) => word.startsWith(wanted) && !used.has(word));
}

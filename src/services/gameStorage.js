const STORAGE_KEY = 'doubleDownJeopardy_savedGames';

function createId(prefix) {
  const value = globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}_${value}`;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function validateGameTemplate(game) {
  if (!game || typeof game !== 'object') return false;
  if (typeof game.id !== 'string' || !game.id.trim()) return false;
  if (typeof game.name !== 'string' || !game.name.trim()) return false;
  if (!Array.isArray(game.pointValues) || game.pointValues.length < 2 || game.pointValues.length > 8) {
    return false;
  }
  if (!game.pointValues.every((points) => Number.isInteger(points) && points > 0)) return false;
  if (new Set(game.pointValues).size !== game.pointValues.length) return false;
  if (!Array.isArray(game.categories) || game.categories.length < 2 || game.categories.length > 8) {
    return false;
  }
  if (game.categoryCount !== undefined && game.categoryCount !== game.categories.length) return false;
  if (game.questionsPerCategory !== undefined
    && game.questionsPerCategory !== game.pointValues.length) return false;
  if (!game.categories.every((category) => (
    category
    && typeof category.id === 'string'
    && category.id.trim()
    && typeof category.name === 'string'
    && category.name.trim()
  ))) return false;
  if (new Set(game.categories.map((category) => category.name.trim().toLowerCase())).size
    !== game.categories.length) return false;
  const categoryIds = new Set(game.categories.map((category) => category.id));
  if (categoryIds.size !== game.categories.length) return false;
  const questionIds = [];
  if (!game.categories.every((category) => (
    Array.isArray(category.questions)
    && category.questions.length === game.pointValues.length
    && category.questions.every((question, index) => {
      if (question && typeof question.id === 'string') questionIds.push(question.id);
      return (
        question
        && typeof question.id === 'string'
        && question.id.trim()
        && question.categoryId === category.id
        && question.points === game.pointValues[index]
        && typeof question.question === 'string'
        && question.question.trim()
        && typeof question.answer === 'string'
        && question.answer.trim()
      );
    })
  ))) return false;
  if (new Set(questionIds).size !== questionIds.length) return false;
  return true;
}

function readGames() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    throw new Error(`Could not access saved games: ${error.message}`);
  }
  if (serialized === null) return [];

  let games;
  try {
    games = JSON.parse(serialized);
  } catch {
    throw new Error('Saved games data is invalid JSON. It has not been overwritten.');
  }
  if (!Array.isArray(games) || !games.every(validateGameTemplate)) {
    throw new Error('Saved games data is malformed. It has not been overwritten.');
  }
  if (new Set(games.map((game) => game.id)).size !== games.length) {
    throw new Error('Saved games contain duplicate IDs. Data has not been overwritten.');
  }
  return games;
}

function writeGames(games) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
  } catch (error) {
    throw new Error(`Could not save games in this browser: ${error.message}`);
  }
}

export function loadSavedGames() {
  return readGames().map(clone);
}

export function loadSavedGame(gameId) {
  const game = readGames().find((item) => item.id === gameId);
  return game ? clone(game) : null;
}

export function saveNewGameTemplate(template) {
  const games = readGames();
  if (!validateGameTemplate(template)) {
    throw new Error('The game is incomplete or invalid. Complete every category, question, and answer.');
  }
  if (games.some((game) => game.id === template.id)) {
    throw new Error('A saved game already uses this ID. Start a new game instead of overwriting it.');
  }
  const now = new Date().toISOString();
  const savedGame = {
    ...clone(template),
    createdAt: template.createdAt || now,
    updatedAt: now,
    categoryCount: template.categories.length,
    questionsPerCategory: template.pointValues.length,
  };
  writeGames([...games, savedGame]);
  return clone(savedGame);
}

export function updateSavedGame(template) {
  const games = readGames();
  if (!validateGameTemplate(template)) {
    throw new Error('The game is incomplete or invalid. Complete every category, question, and answer.');
  }
  const gameIndex = games.findIndex((game) => game.id === template.id);
  if (gameIndex < 0) throw new Error('This saved game no longer exists.');

  const savedGame = {
    ...clone(template),
    createdAt: games[gameIndex].createdAt,
    updatedAt: new Date().toISOString(),
    categoryCount: template.categories.length,
    questionsPerCategory: template.pointValues.length,
  };
  const updatedGames = games.map((game, index) => index === gameIndex ? savedGame : game);
  writeGames(updatedGames);
  return clone(savedGame);
}

export function duplicateSavedGame(gameId) {
  const games = readGames();
  const original = games.find((game) => game.id === gameId);
  if (!original) throw new Error('This saved game no longer exists.');

  let id = createId('game');
  while (games.some((game) => game.id === id)) id = createId('game');

  const nameRoot = `${original.name} Copy`;
  let name = nameRoot;
  let suffix = 2;
  while (games.some((game) => game.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    name = `${nameRoot} ${suffix}`;
    suffix += 1;
  }

  const now = new Date().toISOString();
  const copy = {
    ...clone(original),
    id,
    name,
    createdAt: now,
    updatedAt: now,
    categories: original.categories.map((category) => {
      const categoryId = createId('category');
      return {
        ...clone(category),
        id: categoryId,
        questions: category.questions.map((question) => ({
          ...clone(question),
          id: createId('question'),
          categoryId,
        })),
      };
    }),
  };
  writeGames([...games, copy]);
  return clone(copy);
}

export function deleteSavedGame(gameId) {
  const games = readGames();
  if (!games.some((game) => game.id === gameId)) {
    throw new Error('This saved game no longer exists.');
  }
  writeGames(games.filter((game) => game.id !== gameId));
}

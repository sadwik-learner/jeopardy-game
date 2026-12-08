import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CAT_COLORS,
  CATEGORIES,
  INITIAL_QUESTIONS,
  POINTS,
  TEAM_COLORS,
  WRONG_PTS,
  createQuestions,
} from '../data/questions.js';
import { playSound, playVictoryFanfare } from '../audio.js';

const DEFAULT_NAMES = ['Player 1', 'Player 2', 'Player 3'];
const CUSTOM_CATEGORY_COLORS = [
  '#00f3ff',
  '#7000ff',
  '#39ff14',
  '#ff007f',
  '#ffea00',
  '#ff8c00',
];

export default function useGame() {
  const [teams, setTeams] = useState([]);
  const [activeTeamIdx, setActiveTeamIdx] = useState(0);
  const [usedTiles, setUsedTiles] = useState(() => new Set());
  const [questions, setQuestions] = useState(createQuestions);
  const [gameDefinition, setGameDefinition] = useState(() => ({
    categories: CATEGORIES.map((name) => ({ id: name, name })),
    pointValues: POINTS,
    wrongPoints: WRONG_PTS,
    categoryColors: CAT_COLORS,
    custom: false,
  }));
  const [currentTile, setCurrentTile] = useState(null);
  const [questionPhase, setQuestionPhase] = useState(1);
  const [bets, setBets] = useState({});
  const [answered, setAnswered] = useState(false);
  const [result, setResult] = useState(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualTeamIdx, setManualTeamIdx] = useState(-1);
  const [allTeamsMode, setAllTeamsMode] = useState(false);
  const [manualSign, setManualSign] = useState(1);
  const [manualValue, setManualValue] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [questionDraft, setQuestionDraft] = useState(createQuestions);
  const [teamManagerOpen, setTeamManagerOpen] = useState(false);
  const [teamDraft, setTeamDraft] = useState([]);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamColorIdx, setNewTeamColorIdx] = useState(0);
  const [endGameOpen, setEndGameOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [confetti, setConfetti] = useState([]);
  const [explodingTile, setExplodingTile] = useState(null);
  const toastTimer = useRef();
  const timers = useRef(new Set());

  const setTimer = useCallback((callback, delay) => {
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      callback();
    }, delay);
    timers.current.add(timer);
    return timer;
  }, []);

  const showToast = useCallback((message) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2000);
  }, []);

  const launchConfetti = useCallback(() => {
    setConfetti(Array.from({ length: 40 }, (_, index) => ({
      id: `${Date.now()}-${index}`,
      left: `${Math.random() * 100}vw`,
      color: TEAM_COLORS[Math.floor(Math.random() * TEAM_COLORS.length)],
      duration: `${1 + Math.random()}s`,
    })));
    setTimer(() => setConfetti([]), 2000);
  }, [setTimer]);

  const updateScore = useCallback((index, delta) => {
    setTeams((current) => current.map((team, teamIndex) => (
      teamIndex === index ? { ...team, score: team.score + delta } : team
    )));
  }, []);

  const startGame = useCallback((newTeams, template = null) => {
    const categories = template
      ? template.categories.map(({ id, name }) => ({ id, name }))
      : CATEGORIES.map((name) => ({ id: name, name }));
    const pointValues = template ? [...template.pointValues] : [...POINTS];
    const nextQuestions = template
      ? Object.fromEntries(template.categories.map((category) => [
        category.name,
        category.questions.map((question) => ({
          q: question.question,
          a: question.answer,
        })),
      ]))
      : createQuestions();
    const categoryColors = template
      ? Object.fromEntries(categories.map((category, index) => [
        category.name,
        CUSTOM_CATEGORY_COLORS[index % CUSTOM_CATEGORY_COLORS.length],
      ]))
      : CAT_COLORS;

    setGameDefinition({
      categories,
      pointValues,
      wrongPoints: template
        ? pointValues.map((_, index) => WRONG_PTS[index] ?? ((index + 1) * 10))
        : [...WRONG_PTS],
      categoryColors,
      custom: Boolean(template),
    });
    setQuestions(nextQuestions);
    setQuestionDraft(structuredClone(nextQuestions));
    setTeams(newTeams.map((team) => ({ ...team, score: 0 })));
    setUsedTiles(new Set());
    setActiveTeamIdx(0);
    setCurrentTile(null);
    setQuestionPhase(1);
    setBets({});
    setAnswered(false);
    setResult(null);
    setEndGameOpen(false);
    setManualOpen(false);
    setEditorOpen(false);
    setTeamManagerOpen(false);
  }, []);

  const resetSession = useCallback(() => {
    window.clearTimeout(toastTimer.current);
    toastTimer.current = undefined;
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current.clear();

    setTeams([]);
    setActiveTeamIdx(0);
    setUsedTiles(new Set());
    setQuestions(createQuestions());
    setQuestionDraft(createQuestions());
    setGameDefinition({
      categories: CATEGORIES.map((name) => ({ id: name, name })),
      pointValues: [...POINTS],
      wrongPoints: [...WRONG_PTS],
      categoryColors: CAT_COLORS,
      custom: false,
    });
    setCurrentTile(null);
    setQuestionPhase(1);
    setBets({});
    setAnswered(false);
    setResult(null);
    setManualOpen(false);
    setManualTeamIdx(-1);
    setAllTeamsMode(false);
    setManualSign(1);
    setManualValue('');
    setEditorOpen(false);
    setTeamManagerOpen(false);
    setTeamDraft([]);
    setNewTeamName('');
    setNewTeamColorIdx(0);
    setEndGameOpen(false);
    setToast('');
    setConfetti([]);
    setExplodingTile(null);
  }, []);

  const openTile = useCallback((key, category, pointIndex) => {
    if (usedTiles.has(key)) return;
    setCurrentTile({ key, category, pointIndex });
    setQuestionPhase(1);
    setAnswered(false);
    setResult(null);
    setBets(Object.fromEntries(teams
      .map((_, index) => [index, { stance: null, bid: null }])
      .filter(([index]) => Number(index) !== activeTeamIdx)));
    setExplodingTile(key);
    setTimer(() => setExplodingTile(null), 400);
    playSound('click');
  }, [activeTeamIdx, setTimer, teams, usedTiles]);

  const showQuestion = useCallback(() => setQuestionPhase(2), []);
  const showAnswer = useCallback(() => setQuestionPhase(3), []);

  const selectStance = useCallback((index, stance) => {
    setBets((current) => ({ ...current, [index]: { ...current[index], stance } }));
  }, []);

  const selectBid = useCallback((index, bid) => {
    setBets((current) => ({ ...current, [index]: { ...current[index], bid } }));
  }, []);

  const markResult = useCallback((answerResult) => {
    if (answered || !currentTile) return;
    setAnswered(true);
    setResult(answerResult);
    const pointsIndex = currentTile.pointIndex;
    if (answerResult === 'correct') {
      const points = gameDefinition.pointValues[pointsIndex];
      updateScore(activeTeamIdx, points);
      playSound('correct');
      launchConfetti();
      showToast(`SUCCESS! ${teams[activeTeamIdx].name} +${points}`);
    } else {
      const penalty = gameDefinition.wrongPoints[pointsIndex];
      updateScore(activeTeamIdx, -penalty);
      playSound('wrong');
      showToast(`FAIL! ${teams[activeTeamIdx].name} -${penalty}`);
    }
  }, [activeTeamIdx, answered, currentTile, gameDefinition, launchConfetti, showToast, teams, updateScore]);

  const closeQuestion = useCallback(() => {
    if (currentTile) {
      setUsedTiles((current) => new Set(current).add(currentTile.key));
    }
    setCurrentTile(null);
  }, [currentTile]);

  const applyBets = useCallback(() => {
    if (!answered) {
      showToast('MARK RESULT FIRST');
      return;
    }
    const messages = [];
    Object.entries(bets).forEach(([teamIndex, bet]) => {
      if (!bet.stance || !bet.bid) return;
      const index = Number(teamIndex);
      const bid = bet.bid;
      if (result === 'correct') {
        if (bet.stance === 'support') {
          updateScore(index, bid);
          messages.push(`${teams[index].name} (SUP) +${bid}`);
        } else {
          updateScore(index, -bid);
          updateScore(activeTeamIdx, bid);
          messages.push(`${teams[index].name} (OPP) -${bid}`);
        }
      } else if (bet.stance === 'support') {
        updateScore(index, -bid);
        messages.push(`${teams[index].name} (SUP) -${bid}`);
      } else {
        updateScore(index, bid);
        messages.push(`${teams[index].name} (OPP) +${bid}`);
      }
    });
    messages.forEach((message, index) => setTimer(() => showToast(message), index * 800));
    const wait = messages.length ? messages.length * 800 + 400 : 600;
    setTimer(() => {
      closeQuestion();
      setActiveTeamIdx((current) => (current + 1) % teams.length);
    }, wait);
  }, [activeTeamIdx, answered, bets, closeQuestion, result, setTimer, showToast, teams, updateScore]);

  const openManual = useCallback(() => {
    setManualTeamIdx(-1);
    setAllTeamsMode(false);
    setManualSign(1);
    setManualValue('');
    setManualOpen(true);
  }, []);

  const toggleAllTeams = useCallback(() => {
    setAllTeamsMode((current) => {
      if (!current) setManualTeamIdx(-1);
      return !current;
    });
  }, []);

  const applyManual = useCallback(() => {
    const value = Number.parseInt(manualValue, 10);
    if (Number.isNaN(value) || value <= 0) {
      showToast('INVALID INPUT');
      return;
    }
    const delta = manualSign * value;
    if (allTeamsMode) {
      teams.forEach((_, index) => updateScore(index, delta));
      showToast(`BROADCAST: ${delta > 0 ? '+' : ''}${delta} PTS`);
      setManualOpen(false);
      return;
    }
    if (manualTeamIdx < 0) {
      showToast('SELECT TARGET');
      return;
    }
    updateScore(manualTeamIdx, delta);
    showToast(`${teams[manualTeamIdx].name} MODIFIED`);
    setManualOpen(false);
  }, [allTeamsMode, manualSign, manualTeamIdx, manualValue, showToast, teams, updateScore]);

  const openQuestionEditor = useCallback(() => {
    setQuestionDraft(structuredClone(questions));
    setEditorOpen(true);
  }, [questions]);

  const updateQuestionDraft = useCallback((category, pointIndex, field, value) => {
    setQuestionDraft((current) => ({
      ...current,
      [category]: current[category].map((item, index) => (
        index === pointIndex ? { ...item, [field]: value } : item
      )),
    }));
  }, []);

  const saveQuestions = useCallback(() => {
    setQuestions(structuredClone(questionDraft));
    showToast('DATA SAVED');
    setEditorOpen(false);
  }, [questionDraft, showToast]);

  const resetGame = useCallback(() => {
    if (!window.confirm('ERASE ALL DATA AND RESTART?')) return;
    setUsedTiles(new Set());
    setTeams((current) => current.map((team) => ({ ...team, score: 0 })));
    setActiveTeamIdx(0);
    showToast('SYSTEM RESET');
  }, [showToast]);

  const openTeamManager = useCallback(() => {
    setTeamDraft(teams.map((team) => ({ ...team })));
    setNewTeamName('');
    setNewTeamColorIdx(teams.length % TEAM_COLORS.length);
    setTeamManagerOpen(true);
  }, [teams]);

  const updateTeamDraft = useCallback((index, updates) => {
    setTeamDraft((current) => current.map((team, teamIndex) => (
      teamIndex === index ? { ...team, ...updates } : team
    )));
  }, []);

  const removeDraftTeam = useCallback((index) => {
    if (teamDraft.length <= 2) {
      showToast('MINIMUM 2 PLAYERS');
      return;
    }
    setTeamDraft((current) => current.filter((_, teamIndex) => teamIndex !== index));
  }, [showToast, teamDraft.length]);

  const cycleTeamColor = useCallback((index) => {
    updateTeamDraft(index, { color: TEAM_COLORS[Math.floor(Math.random() * TEAM_COLORS.length)] });
  }, [updateTeamDraft]);

  const addTeamMidGame = useCallback(() => {
    if (teamDraft.length >= 8) {
      showToast('ROSTER FULL');
      return;
    }
    const name = newTeamName.trim();
    if (!name) return;
    setTeamDraft((current) => [...current, {
      name,
      color: TEAM_COLORS[newTeamColorIdx],
      score: 0,
    }]);
    showToast('PLAYER ADDED');
    setNewTeamName('');
  }, [newTeamColorIdx, newTeamName, showToast, teamDraft.length]);

  const saveTeamManager = useCallback(() => {
    const updatedTeams = teamDraft.map((team, index) => ({
      ...team,
      name: team.name.trim() || teams[index]?.name || team.name,
    }));
    setTeams(updatedTeams);
    setActiveTeamIdx((current) => Math.min(current, updatedTeams.length - 1));
    setTeamManagerOpen(false);
    showToast('ROSTER SAVED');
  }, [showToast, teamDraft, teams]);

  const endGame = useCallback(() => {
    if (!window.confirm('INITIATE ENDGAME SEQUENCE?')) return;
    setEndGameOpen(true);
    launchConfetti();
    setTimer(playVictoryFanfare, 400);
  }, [launchConfetti, setTimer]);

  const backToGame = useCallback(() => setEndGameOpen(false), []);

  const playAgain = useCallback(() => {
    if (!window.confirm('INSERT COIN TO CONTINUE? (RESET SCORES)')) return;
    setEndGameOpen(false);
    setUsedTiles(new Set());
    setTeams((current) => current.map((team) => ({ ...team, score: 0 })));
    setActiveTeamIdx(0);
  }, []);

  const replayCelebration = useCallback(() => {
    launchConfetti();
    playVictoryFanfare();
  }, [launchConfetti]);

  useEffect(() => () => {
    window.clearTimeout(toastTimer.current);
    timers.current.forEach(window.clearTimeout);
    timers.current.clear();
  }, []);

  return {
    activeTeamIdx,
    addTeamMidGame,
    allTeamsMode,
    applyBets,
    applyManual,
    answered,
    backToGame,
    bets,
    categories: gameDefinition.categories.map((category) => category.name),
    isCustomGame: gameDefinition.custom,
    closeQuestion,
    confetti,
    currentTile,
    cycleTeamColor,
    endGame,
    endGameOpen,
    editorOpen,
    explodingTile,
    launchConfetti,
    markResult,
    manualOpen,
    manualSign,
    manualTeamIdx,
    manualValue,
    newTeamColorIdx,
    newTeamName,
    openManual,
    openQuestionEditor,
    openTeamManager,
    openTile,
    playAgain,
    questionDraft,
    questionPhase,
    questions,
    removeDraftTeam,
    replayCelebration,
    resetGame,
    resetSession,
    result,
    saveQuestions,
    saveTeamManager,
    selectBid,
    selectStance,
    setActiveTeamIdx,
    setAllTeamsMode,
    setEditorOpen,
    setManualOpen,
    setManualSign,
    setManualTeamIdx,
    setManualValue,
    setNewTeamColorIdx,
    setNewTeamName,
    setQuestionPhase,
    setTeamManagerOpen,
    setTeams,
    setToast,
    setUsedTiles,
    showAnswer,
    showQuestion,
    showToast,
    startGame,
    teams,
    teamDraft,
    teamManagerOpen,
    toggleAllTeams,
    toast,
    updateQuestionDraft,
    updateTeamDraft,
    usedTiles,
    winner: [...teams].sort((a, b) => b.score - a.score)[0],
    sortedTeams: [...teams].sort((a, b) => b.score - a.score),
    points: gameDefinition.pointValues,
    categoryColors: gameDefinition.categoryColors,
    wrongPoints: gameDefinition.wrongPoints,
    initialTeamNames: DEFAULT_NAMES,
    initialQuestions: INITIAL_QUESTIONS,
  };
}

import React, { useEffect, useRef, useState } from 'react';
import {
  cleanupAudio,
  playChiptune,
  stopChiptune,
} from './audio.js';
import Confetti from './components/Confetti.jsx';
import EndGameScreen from './components/EndGameScreen.jsx';
import GameBoard from './components/GameBoard.jsx';
import GameSelectionScreen from './components/GameSelectionScreen.jsx';
import Header from './components/Header.jsx';
import IntroScreen from './components/IntroScreen.jsx';
import ManualPointsModal from './components/ManualPointsModal.jsx';
import QuestionEditor from './components/QuestionEditor.jsx';
import QuestionModal from './components/QuestionModal.jsx';
import Scoreboard from './components/Scoreboard.jsx';
import SetupScreen from './components/SetupScreen.jsx';
import TeamManager from './components/TeamManager.jsx';
import Toast from './components/Toast.jsx';
import DynamicGamesScreen from './components/DynamicGamesScreen.jsx';
import useGame from './hooks/useGame.js';

const MUSIC_URL = 'https://ia801309.us.archive.org/28/items/RetroGameMusic/RetroGameMusic.mp3';

export default function App() {
  const game = useGame();
  const [screen, setScreen] = useState('intro');
  const [activeGameTemplate, setActiveGameTemplate] = useState(null);
  const [flash, setFlash] = useState(false);
  const audioRef = useRef(null);
  const musicUnavailable = useRef(false);
  const musicRequested = useRef(false);
  const timers = useRef(new Set());

  const delay = (callback, duration) => {
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      callback();
    }, duration);
    timers.current.add(timer);
  };

  useEffect(() => () => {
    timers.current.forEach(window.clearTimeout);
    timers.current.clear();
    musicRequested.current = false;
    if (audioRef.current) audioRef.current.pause();
    cleanupAudio();
  }, []);

  useEffect(() => {
    if (!game.endGameOpen) return undefined;
    setFlash(true);
    const timer = window.setTimeout(() => setFlash(false), 2000);
    return () => window.clearTimeout(timer);
  }, [game.endGameOpen]);

  const playBackgroundMusic = () => {
    musicRequested.current = true;
    if (musicUnavailable.current) {
      playChiptune();
      return;
    }
    if (audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch((error) => {
        if (!musicRequested.current) return;
        musicUnavailable.current = true;
        console.warn('Background music unavailable; using synthesized chiptune instead.', error);
        playChiptune();
      });
    }
  };

  const stopBackgroundMusic = () => {
    musicRequested.current = false;
    stopChiptune();
    if (audioRef.current) audioRef.current.pause();
  };

  const handleMusicError = () => {
    if (!musicRequested.current) return;
    musicUnavailable.current = true;
    console.warn('Background music could not be loaded; using synthesized chiptune instead.');
    if (musicRequested.current) playChiptune();
  };

  const openGameSelection = () => {
    stopChiptune();
    delay(() => setScreen('selection'), 300);
    playBackgroundMusic();
  };

  const beginGame = (teams) => {
    game.startGame(teams, activeGameTemplate);
    setScreen('game');
  };

  const backToIntro = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current.clear();
    stopChiptune();
    musicRequested.current = false;
    if (audioRef.current) audioRef.current.pause();
    cleanupAudio();
    game.resetSession();
    setActiveGameTemplate(null);
    setFlash(false);
    setScreen('intro');
  };

  const resumeMusic = () => {
    game.backToGame();
    stopChiptune();
    playBackgroundMusic();
  };

  const endGame = () => {
    stopChiptune();
    game.endGame();
  };

  return (
    <div className={`app-root${flash ? ' arcade-flash' : ''}`}>
      <div className="stars-bg" />
      <div className="horizon-line" />
      <div className="grid-bg" />
      <div className="scanlines" />
      <audio ref={audioRef} loop preload="none" onError={handleMusicError}>
        <source src={MUSIC_URL} type="audio/mpeg" />
      </audio>

      {screen === 'intro' && <IntroScreen onStart={openGameSelection} />}
      {screen === 'selection' && (
        <GameSelectionScreen
          onDefaultGame={() => {
            setActiveGameTemplate(null);
            setScreen('setup');
          }}
          onDynamicGames={() => setScreen('dynamic-games')}
          onBack={backToIntro}
        />
      )}
      <div hidden={screen !== 'dynamic-games'}>
        <DynamicGamesScreen
          onBack={() => setScreen('selection')}
          onCreateNewGame={stopBackgroundMusic}
          onPlayGame={(template) => {
            setActiveGameTemplate(template);
            setScreen('setup');
          }}
        />
      </div>
      {screen === 'setup' && (
        <SetupScreen
          onStart={beginGame}
          onBack={() => setScreen(activeGameTemplate ? 'dynamic-games' : 'selection')}
          showToast={game.showToast}
        />
      )}
      {screen === 'game' && (
        <div className="app">
          <Header />
          <div className="main-layout">
            <Scoreboard
              teams={game.teams}
              activeTeamIdx={game.activeTeamIdx}
              answeringTeamIdx={game.currentTile ? game.activeTeamIdx : -1}
              onSelectTeam={game.setActiveTeamIdx}
              onManualPoints={game.openManual}
              onManageTeams={game.openTeamManager}
            />
            <div className={`board-wrap${game.isCustomGame ? ' dynamic-board-wrap' : ''}`}>
              <GameBoard
                categories={game.categories}
                points={game.points}
                categoryColors={game.categoryColors}
                isCustomGame={game.isCustomGame}
                usedTiles={game.usedTiles}
                explodingTile={game.explodingTile}
                onSelectTile={game.openTile}
              />
              <div className="action-bar">
                <button className="action-bar-btn gold" onClick={game.openManual}>MOD POINTS</button>
                <button className="action-bar-btn purple" onClick={game.openQuestionEditor}>
                  DEV MODE (Q&apos;S)
                </button>
                <button className="action-bar-btn" onClick={game.resetGame}>RESET</button>
                <button
                  className="action-bar-btn"
                  style={{ borderColor: 'var(--neon-pink)', color: 'var(--neon-pink)' }}
                  onClick={endGame}
                >GAME OVER</button>
              </div>
            </div>
          </div>

          <QuestionModal
            tile={game.currentTile && {
              ...game.currentTile,
              question: game.questions[game.currentTile.category][game.currentTile.pointIndex],
            }}
            pointValue={game.currentTile && game.points[game.currentTile.pointIndex]}
            categoryColor={game.currentTile && game.categoryColors[game.currentTile.category]}
            teams={game.teams}
            activeTeamIdx={game.activeTeamIdx}
            phase={game.questionPhase}
            bets={game.bets}
            answered={game.answered}
            result={game.result}
            onShowQuestion={game.showQuestion}
            onShowAnswer={game.showAnswer}
            onSelectStance={game.selectStance}
            onSelectBid={game.selectBid}
            onMarkResult={game.markResult}
            onApplyBets={game.applyBets}
            onClose={game.closeQuestion}
          />
          <ManualPointsModal
            open={game.manualOpen}
            teams={game.teams}
            selectedTeam={game.manualTeamIdx}
            allTeamsMode={game.allTeamsMode}
            sign={game.manualSign}
            value={game.manualValue}
            onSelectTeam={(index) => {
              if (game.allTeamsMode) game.setAllTeamsMode(false);
              game.setManualTeamIdx(index);
            }}
            onToggleAll={game.toggleAllTeams}
            onSelectSign={game.setManualSign}
            onChangeValue={game.setManualValue}
            onApply={game.applyManual}
            onClose={() => game.setManualOpen(false)}
          />
          <QuestionEditor
            open={game.editorOpen}
            questions={game.questionDraft}
            categories={game.categories}
            points={game.points}
            categoryColors={game.categoryColors}
            onChange={game.updateQuestionDraft}
            onSave={game.saveQuestions}
            onClose={() => game.setEditorOpen(false)}
          />
          <TeamManager
            open={game.teamManagerOpen}
            teams={game.teamDraft}
            newName={game.newTeamName}
            newColorIdx={game.newTeamColorIdx}
            onUpdateTeam={game.updateTeamDraft}
            onRemoveTeam={game.removeDraftTeam}
            onCycleColor={game.cycleTeamColor}
            onChangeNewName={game.setNewTeamName}
            onCycleNewColor={() => game.setNewTeamColorIdx((current) => (current + 1) % 6)}
            onAddTeam={game.addTeamMidGame}
            onSave={game.saveTeamManager}
            onClose={() => game.setTeamManagerOpen(false)}
          />
          <EndGameScreen
            open={game.endGameOpen}
            sortedTeams={game.sortedTeams}
            onReplay={game.replayCelebration}
            onBack={resumeMusic}
            onContinue={game.playAgain}
            onReturnHome={backToIntro}
          />
        </div>
      )}
      <Confetti pieces={game.confetti} />
      <Toast message={game.toast} />
    </div>
  );
}

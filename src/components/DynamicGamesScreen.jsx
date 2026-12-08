import React, { useState } from 'react';
import GameConfiguration from './GameConfiguration.jsx';
import QuestionMatrixEditor from './QuestionMatrixEditor.jsx';
import StoredGames from './StoredGames.jsx';
import { saveNewGameTemplate, updateSavedGame } from '../services/gameStorage.js';

export default function DynamicGamesScreen({
  onBack,
  onCreateNewGame,
  onPlayGame,
}) {
  const [message, setMessage] = useState('');
  const [view, setView] = useState('landing');
  const [configuration, setConfiguration] = useState(null);
  const [editingGameId, setEditingGameId] = useState(null);
  const [storedNotice, setStoredNotice] = useState('');
  const [storedError, setStoredError] = useState('');

  const openConfiguration = () => {
    setMessage('');
    setConfiguration(null);
    setEditingGameId(null);
    onCreateNewGame();
    setView('configuration');
  };

  const saveGame = (template) => {
    try {
      if (editingGameId) updateSavedGame(template);
      else saveNewGameTemplate(template);
      setStoredNotice(editingGameId ? 'GAME UPDATED' : 'GAME SAVED');
      setStoredError('');
      setView('stored-games');
    } catch (error) {
      setStoredError(error.message);
      setView('stored-games');
    }
  };

  return (
    <>
      <div className="game-selection-screen dynamic-games-screen" hidden={view !== 'landing'}>
        <div className="game-selection-box">
          <div className="game-selection-title">DYNAMIC GAMES</div>
          <div className="game-selection-subtitle">YOUR NEXT ARCADE CHALLENGE</div>

          <div className="game-selection-options">
            <section className="game-selection-option dynamic-game-option">
              <h2>CREATE NEW GAME</h2>
              <p>Start building a custom Jeopardy game.</p>
              <button className="dynamic-action-btn" onClick={openConfiguration}>CREATE NEW GAME</button>
            </section>

            <section className="game-selection-option default-game-option">
              <h2>STORED GAMES</h2>
              <p>Browse your saved Jeopardy games.</p>
              <button
                className="start-btn"
                onClick={() => {
                  setStoredNotice('');
                  setStoredError('');
                  setView('stored-games');
                }}
              >STORED GAMES</button>
            </section>
          </div>

          <div className="dynamic-placeholder" aria-live="polite">{message}</div>
          <button className="action-bar-btn gold game-selection-back" onClick={onBack}>BACK TO GAME SELECTION</button>
        </div>
      </div>

      <div hidden={view !== 'configuration'}>
        <GameConfiguration
          key={editingGameId || 'new-game'}
          initialConfiguration={editingGameId ? configuration : null}
          onBack={() => setView(editingGameId ? 'stored-games' : 'landing')}
          onContinue={(nextConfiguration) => {
            setConfiguration(nextConfiguration);
            setView('question-matrix');
          }}
        />
      </div>

      {configuration && (
        <div hidden={view !== 'question-matrix'}>
          <QuestionMatrixEditor
            key={configuration.id}
            configuration={configuration}
            initialCategories={configuration.categories}
            onBack={() => setView('configuration')}
            onSave={saveGame}
          />
        </div>
      )}

      {view === 'stored-games' && (
        <StoredGames
          onBack={() => setView('landing')}
          onCreateGame={openConfiguration}
          onEditGame={(game) => {
            setConfiguration(game);
            setEditingGameId(game.id);
            setView('configuration');
          }}
          onPlayGame={onPlayGame}
          notice={storedNotice}
          errorNotice={storedError}
        />
      )}
    </>
  );
}

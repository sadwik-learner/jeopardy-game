import React, { useEffect, useState } from 'react';
import {
  deleteSavedGame,
  duplicateSavedGame,
  loadSavedGames,
} from '../services/gameStorage.js';

function formatDate(value) {
  if (!value) return 'Unknown date';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Unknown date' : date.toLocaleDateString();
}

export default function StoredGames({
  onBack,
  onCreateGame,
  onEditGame,
  onPlayGame,
  notice,
  errorNotice,
}) {
  const [games, setGames] = useState([]);
  const [error, setError] = useState('');
  const [noticeMessage, setNoticeMessage] = useState(notice || '');

  const refreshGames = () => {
    try {
      setGames(loadSavedGames());
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    refreshGames();
  }, []);

  const duplicateGame = (gameId) => {
    try {
      duplicateSavedGame(gameId);
      setNoticeMessage('GAME DUPLICATED');
      refreshGames();
    } catch (duplicateError) {
      setError(duplicateError.message);
    }
  };

  const removeGame = (game) => {
    if (!window.confirm(`DELETE "${game.name}"? This cannot be undone.`)) return;
    try {
      deleteSavedGame(game.id);
      setNoticeMessage('GAME DELETED');
      refreshGames();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <div className="game-selection-screen stored-games-screen">
      <div className="game-selection-box stored-games-box">
        <div className="game-selection-title">STORED GAMES</div>
        <div className="game-selection-subtitle">YOUR SAVED ARCADE TEMPLATES</div>

        {noticeMessage && <div className="stored-games-notice" role="status">{noticeMessage}</div>}
        {(error || errorNotice) && (
          <div className="configuration-errors" role="alert">{error || errorNotice}</div>
        )}

        {!error && games.length === 0 && (
          <div className="stored-games-empty">
            <p>No saved games yet.</p>
            <p>Create a game and save its completed question matrix to see it here.</p>
            <button className="dynamic-action-btn" onClick={onCreateGame}>CREATE NEW GAME</button>
          </div>
        )}

        {!error && games.length > 0 && (
          <div className="stored-games-list">
            <button className="action-bar-btn gold stored-games-refresh" onClick={refreshGames}>
              REFRESH LIST
            </button>
            {games.map((game) => (
              <article className="stored-game-card" key={game.id}>
                <div className="stored-game-details">
                  <h2>{game.name}</h2>
                  <p>{game.categories.length} categories · {game.pointValues.length} questions each</p>
                  <p>Created {formatDate(game.createdAt)} · Updated {formatDate(game.updatedAt)}</p>
                </div>
                <div className="stored-game-actions">
                  <button className="start-btn" onClick={() => onPlayGame(game)}>PLAY</button>
                  <button className="dynamic-action-btn" onClick={() => onEditGame(game)}>EDIT</button>
                  <button className="action-bar-btn gold" onClick={() => duplicateGame(game.id)}>DUPLICATE</button>
                  <button className="action-bar-btn stored-game-delete" onClick={() => removeGame(game)}>DELETE</button>
                </div>
              </article>
            ))}
            <button className="dynamic-action-btn stored-games-create" onClick={onCreateGame}>
              CREATE NEW GAME
            </button>
          </div>
        )}

        <button className="action-bar-btn gold game-selection-back" onClick={onBack}>
          BACK TO DYNAMIC GAMES
        </button>
      </div>
    </div>
  );
}

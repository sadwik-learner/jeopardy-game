import React, { useState } from 'react';
import { TEAM_COLORS } from '../data/questions.js';

const DEFAULT_NAMES = ['Player 1', 'Player 2', 'Player 3'];

export default function SetupScreen({ onStart, onBack, showToast }) {
  const [players, setPlayers] = useState(() => DEFAULT_NAMES.map((name, index) => ({
    name,
    color: TEAM_COLORS[index],
  })));

  const addPlayer = () => {
    if (players.length >= 6) {
      showToast('MAX 6 PLAYERS');
      return;
    }
    setPlayers((current) => [...current, {
      name: '',
      color: TEAM_COLORS[current.length % TEAM_COLORS.length],
    }]);
  };

  const updatePlayer = (index, updates) => {
    setPlayers((current) => current.map((player, playerIndex) => (
      playerIndex === index ? { ...player, ...updates } : player
    )));
  };

  const start = () => {
    if (players.length < 2) {
      showToast('INSERT 2 COINS (TEAMS)');
      return;
    }
    onStart(players.map((player, index) => ({
      name: player.name.trim() || `P${index + 1}`,
      color: player.color,
      score: 0,
    })));
  };

  return (
    <div className="setup-screen">
      <div className="setup-box">
        <div className="setup-title">DOUBLE DOWN</div>
        <div className="setup-sub2">ARCADE EDITION</div>
        <div className="setup-teams">
          {players.map((player, index) => (
            <div className="setup-team-row" key={`setup-${index}`}>
              <div className="color-dot-pick" style={{ background: player.color }} title="Color" />
              <input
                className="setup-team-input"
                placeholder="Name"
                value={player.name}
                onChange={(event) => updatePlayer(index, { name: event.target.value })}
              />
              <button
                className="remove-team-btn"
                onClick={() => setPlayers((current) => current.filter((_, playerIndex) => playerIndex !== index))}
              >X</button>
            </div>
          ))}
        </div>
        <button className="add-team-setup-btn" onClick={addPlayer}>+ Insert Coin (Add Team)</button>
        <button className="start-btn" onClick={start}>PRESS START</button>
        <button className="action-bar-btn gold setup-back-btn" onClick={onBack}>BACK TO GAME SELECTION</button>
      </div>
    </div>
  );
}

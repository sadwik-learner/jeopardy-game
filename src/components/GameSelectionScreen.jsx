import React from 'react';

export default function GameSelectionScreen({ onDefaultGame, onDynamicGames, onBack }) {
  return (
    <div className="game-selection-screen">
      <div className="game-selection-box">
        <div className="game-selection-title">SELECT GAME MODE</div>
        <div className="game-selection-subtitle">CHOOSE YOUR ARCADE EXPERIENCE</div>

        <div className="game-selection-options">
          <section className="game-selection-option default-game-option">
            <h2>DEFAULT GAME</h2>
            <p>Play Double Down Jeopardy with the original categories, questions, and rules.</p>
            <button className="start-btn" onClick={onDefaultGame}>PLAY DEFAULT GAME</button>
          </section>

          <section className="game-selection-option dynamic-game-option">
            <h2>DYNAMIC GAMES</h2>
            <p>Explore the next generation of custom Jeopardy games.</p>
            <button className="dynamic-action-btn" onClick={onDynamicGames}>EXPLORE DYNAMIC GAMES</button>
          </section>
        </div>

        <button className="action-bar-btn gold game-selection-back" onClick={onBack}>BACK TO INTRO</button>
      </div>
    </div>
  );
}

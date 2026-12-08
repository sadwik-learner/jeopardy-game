import React, { useEffect, useState } from 'react';

const RANK_LABELS = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH', '7TH', '8TH'];
const RANK_CLASSES = ['gold-rank', 'silver-rank', 'bronze-rank', '', '', '', '', ''];

export default function EndGameScreen({
  open, sortedTeams, onReplay, onBack, onContinue, onReturnHome,
}) {
  const winner = sortedTeams[0];
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (!open || !winner) return undefined;
    if (winner.score === 0) {
      setAnimatedScore(0);
      return undefined;
    }
    let count = 0;
    const step = Math.ceil(winner.score / 30);
    const timer = window.setInterval(() => {
      count += step;
      if (count >= winner.score) {
        count = winner.score;
        window.clearInterval(timer);
      }
      setAnimatedScore(count);
    }, 30);
    return () => window.clearInterval(timer);
  }, [open, winner?.score]);

  if (!open || !winner) return null;
  return (
    <div className="endgame-screen open">
      <div className="endgame-inner">
        <div className="endgame-logo">DOUBLE DOWN JEOPARDY</div>
        <div className="endgame-subtitle">GAME OVER</div>
        <div className="endgame-winner-label">FINAL STANDINGS</div>
        <div className="winner-card" style={{ '--winner-color': winner.color }}>
          <div className="winner-crown">🏆</div>
          <div className="winner-name">{winner.name}</div>
          <div className="winner-score">{animatedScore}</div>
          <div className="winner-score-label">TOTAL POINTS</div>
        </div>
        <div className="leaderboard">
          {sortedTeams.slice(1).map((team, rank) => (
            <div className="lb-row" style={{ '--lb-color': team.color }} key={`${team.name}-${rank}`}>
              <div className={`lb-rank ${RANK_CLASSES[rank + 1] || ''}`}>{RANK_LABELS[rank + 1]}</div>
              <div className="lb-name" style={{ color: team.color }}>{team.name}</div>
              <div className="lb-score">{team.score}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="endgame-btn primary" onClick={onReplay}>REPLAY ANIM</button>
          <button className="endgame-btn secondary" onClick={onBack}>BACK TO GAME</button>
          <button className="endgame-btn danger" onClick={onContinue}>CONTINUE? (RESET)</button>
          <button className="endgame-btn secondary" onClick={onReturnHome}>RETURN TO HOME PAGE</button>
        </div>
      </div>
    </div>
  );
}

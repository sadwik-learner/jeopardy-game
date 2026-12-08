import React, { useEffect, useRef, useState } from 'react';

export default function TeamCard({ team, index, active, answering, onSelect }) {
  const [bump, setBump] = useState(false);
  const previousScore = useRef(team.score);

  useEffect(() => {
    if (previousScore.current !== team.score) {
      previousScore.current = team.score;
      setBump(true);
      const timer = window.setTimeout(() => setBump(false), 300);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [team.score]);

  return (
    <div
      className={`team-card${active ? ' active' : ''}${answering ? ' answering' : ''}`}
      style={{ '--team-color': team.color }}
      onClick={() => onSelect(index)}
    >
      <div className="team-header">
        <div className="team-name" style={{ color: team.color }}>{team.name}</div>
        <div className="team-dot" style={{ background: team.color }} />
      </div>
      <div className={`team-score${bump ? ' bump' : ''}`} style={{ color: team.color }}>{team.score}</div>
      <div className="team-label">PTS</div>
      <div className="turn-badge" style={{ background: team.color }}>TURN</div>
    </div>
  );
}

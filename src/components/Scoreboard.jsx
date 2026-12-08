import React from 'react';
import TeamCard from './TeamCard.jsx';

export default function Scoreboard({
  teams, activeTeamIdx, answeringTeamIdx, onSelectTeam, onManualPoints, onManageTeams,
}) {
  return (
    <div className="scoreboard">
      <div className="scoreboard-title">HIGH SCORES</div>
      <div>
        {teams.map((team, index) => (
          <TeamCard
            key={`${team.name}-${index}`}
            team={team}
            index={index}
            active={index === activeTeamIdx}
            answering={index === answeringTeamIdx}
            onSelect={onSelectTeam}
          />
        ))}
      </div>
      <button className="manual-pts-btn" onClick={onManualPoints}>+/- POINTS</button>
      <button
        className="manual-pts-btn"
        style={{ borderColor: 'var(--neon-blue)', color: 'var(--neon-blue)' }}
        onClick={onManageTeams}
      >TEAMS</button>
    </div>
  );
}

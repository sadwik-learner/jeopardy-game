import React from 'react';

export default function ManualPointsModal({
  open, teams, selectedTeam, allTeamsMode, sign, value,
  onSelectTeam, onToggleAll, onSelectSign, onChangeValue, onApply, onClose,
}) {
  if (!open) return null;
  return (
    <div className="modal-overlay open">
      <div className="manual-box">
        <button className="manual-close" onClick={onClose}>X</button>
        <div className="manual-title">SYSTEM HACK: POINTS</div>
        <div className="modal-section-title">SELECT TARGET</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          {teams.map((team, index) => (
            <button
              className={`manual-team-btn${!allTeamsMode && selectedTeam === index ? ' sel' : ''}`}
              key={`manual-${index}`}
              onClick={() => onSelectTeam(index)}
            >
              <span style={{ width: 12, height: 12, background: team.color, display: 'inline-block', flexShrink: 0 }} />
              {team.name}
              <span style={{ marginLeft: 'auto', fontFamily: "'Press Start 2P',cursive", fontSize: 8, color: team.color }}>{team.score}</span>
            </button>
          ))}
        </div>
        <button
          onClick={onToggleAll}
          style={{
            width: '100%', padding: 10, border: `2px dashed ${allTeamsMode ? 'var(--neon-gold)' : '#555'}`,
            background: allTeamsMode ? 'var(--neon-gold)' : '#000',
            color: allTeamsMode ? '#000' : '#aaa', fontFamily: "'VT323',monospace", fontSize: 20,
            cursor: 'pointer', marginBottom: 16, textTransform: 'uppercase',
          }}
        >{allTeamsMode ? 'ALL TEAMS SELECTED' : 'ALL TEAMS (BROADCAST)'}</button>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <input
            className="manual-pts-input"
            type="number"
            placeholder="Value"
            min="1"
            value={value}
            onChange={(event) => onChangeValue(event.target.value)}
          />
          <div style={{ display: 'flex', gap: 5 }}>
            <button className={`sign-btn pos${sign === 1 ? ' sel' : ''}`} onClick={() => onSelectSign(1)}>+</button>
            <button className={`sign-btn neg${sign === -1 ? ' sel' : ''}`} onClick={() => onSelectSign(-1)}>-</button>
          </div>
        </div>
        <button className="manual-apply-btn" onClick={onApply}>EXECUTE COMMAND</button>
      </div>
    </div>
  );
}

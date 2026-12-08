import React from 'react';

export default function TeamManager({
  open, teams, newName, newColorIdx, onUpdateTeam, onRemoveTeam, onCycleColor,
  onChangeNewName, onCycleNewColor, onAddTeam, onSave, onClose,
}) {
  if (!open) return null;
  const colors = ['#00f3ff', '#ff007f', '#39ff14', '#ffea00', '#7000ff', '#ff8c00'];
  return (
    <div className="modal-overlay open">
      <div className="manual-box" style={{ maxWidth: 450, borderColor: 'var(--neon-blue)', boxShadow: '8px 8px 0px rgba(0,243,255,0.3)' }}>
        <button className="manual-close" onClick={onClose}>X</button>
        <div className="manual-title" style={{ color: 'var(--neon-blue)' }}>MANAGE ROSTER</div>
        <div className="modal-section-title">EDIT PLAYERS</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
          {teams.map((team, index) => (
            <div key={`roster-${index}`} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#000', border: '2px solid #333', padding: 10 }}>
              <div
                className="color-dot-pick"
                style={{ background: team.color, borderColor: '#fff' }}
                onClick={() => onCycleColor(index)}
              />
              <input
                className="manual-pts-input"
                value={team.name}
                onChange={(event) => onUpdateTeam(index, { name: event.target.value })}
              />
              <button className="remove-team-btn" onClick={() => onRemoveTeam(index)}>X</button>
            </div>
          ))}
        </div>
        <div className="modal-section-title">NEW PLAYER ENTRY</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16 }}>
          <input
            className="manual-pts-input"
            placeholder="Name"
            style={{ flex: 1 }}
            value={newName}
            onChange={(event) => onChangeNewName(event.target.value)}
          />
          <div
            className="color-dot-pick"
            style={{ background: colors[newColorIdx], borderColor: '#fff' }}
            onClick={onCycleNewColor}
          />
        </div>
        <button
          className="manual-apply-btn"
          style={{ borderColor: 'var(--neon-blue)', background: '#000', color: 'var(--neon-blue)', marginBottom: 10 }}
          onClick={onAddTeam}
        >ADD PLAYER</button>
        <button className="manual-apply-btn" onClick={onSave}>SAVE ROSTER</button>
      </div>
    </div>
  );
}

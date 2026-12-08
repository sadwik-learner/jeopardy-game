import React from 'react';

export default function QuestionModal({
  tile, teams, activeTeamIdx, phase, bets, answered, result,
  pointValue, categoryColor,
  onShowQuestion, onShowAnswer, onSelectStance, onSelectBid, onMarkResult,
  onApplyBets, onClose,
}) {
  if (!tile) return null;
  const { category } = tile;
  const points = pointValue;
  const question = tile.question;
  const activeTeam = teams[activeTeamIdx];
  const challengers = teams.map((team, index) => ({ team, index }))
    .filter(({ index }) => index !== activeTeamIdx);

  return (
    <div className="modal-overlay open">
      <div className="modal" style={{ '--modal-color': categoryColor }}>
        <div className="modal-top">
          <div><div className="modal-cat-badge">{category.toUpperCase()}</div></div>
          <div style={{ textAlign: 'right' }}>
            <div className="modal-pts-badge">{points} PTS</div>
            <div style={{ fontSize: 16, color: 'var(--text-secondary)', marginTop: 5, fontFamily: "'VT323',monospace" }}>
              {['PHASE 1 - BETS', 'PHASE 2 - READ', 'PHASE 3 - RESULT'][phase - 1]}
            </div>
          </div>
        </div>

        {phase === 1 && (
          <div>
            <div style={{ background: '#000', border: '2px solid #333', padding: 16, marginBottom: 20, textAlign: 'center' }}>
              <div style={{ fontSize: 10, color: '#aaa', fontFamily: "'Press Start 2P',cursive", marginBottom: 10 }}>CATEGORY &amp; POINTS</div>
              <div style={{ fontSize: 14, color: 'var(--modal-color)', textShadow: '2px 2px 0px #000', fontFamily: "'Press Start 2P',cursive", lineHeight: 1.5 }}>
                {category.toUpperCase()} — {points} PTS
              </div>
            </div>
            <div className="modal-section-title">PLAYER 1</div>
            <div style={{ background: '#000', border: '2px solid #555', padding: 12, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 18, fontFamily: "'VT323',monospace", color: '#aaa' }}>Currently Answering</div>
              <div className="answering-name" style={{ color: activeTeam?.color }}>{activeTeam?.name || '—'}</div>
            </div>
            <div className="betting-section">
              <div className="modal-section-title">CHALLENGERS</div>
              <div className="other-teams-grid">
                {challengers.map(({ team, index }) => (
                  <div className="other-team-row" key={`challenger-${index}`}>
                    <div className="other-team-name" style={{ color: team.color }}>{team.name}</div>
                    <div className="stance-btns">
                      {['support', 'oppose'].map((stance) => (
                        <button
                          className={`stance-btn ${stance}${bets[index]?.stance === stance ? ' selected' : ''}`}
                          key={stance}
                          onClick={() => onSelectStance(index, stance)}
                        >{stance === 'support' ? 'SUP' : 'OPP'}</button>
                      ))}
                    </div>
                    <div className="bid-btns">
                      {[20, 30, 40, 50].map((bid) => (
                        <button
                          className={`bid-btn${bets[index]?.bid === bid ? ' selected' : ''}`}
                          key={bid}
                          onClick={() => onSelectBid(index, bid)}
                        >{bid}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="reveal-btn" onClick={onShowQuestion}>LOCK IN / SHOW Q</button>
              <button className="close-btn" onClick={onClose}>CANCEL</button>
            </div>
          </div>
        )}

        {phase === 2 && (
          <div>
            <div className="modal-question">{question.q}</div>
            <div className="modal-footer">
              <button className="reveal-btn" onClick={onShowAnswer}>REVEAL ANSWER</button>
              <button className="close-btn" onClick={onClose}>CANCEL</button>
            </div>
          </div>
        )}

        {phase === 3 && (
          <div>
            <div className="modal-question">{question.q}</div>
            <div className="answer-box">
              <div className="answer-label">ANSWER</div>
              <div className="answer-text">{question.a}</div>
            </div>
            <div className="modal-section-title">VERIFY — <span style={{ color: activeTeam?.color }}>{activeTeam?.name}</span></div>
            <div className="result-btns" style={{ marginBottom: 20 }}>
              <button className={`result-btn btn-correct${result === 'correct' ? ' selected' : ''}`} onClick={() => onMarkResult('correct')}>CORRECT</button>
              <button className={`result-btn btn-wrong${result === 'wrong' ? ' selected' : ''}`} onClick={() => onMarkResult('wrong')}>WRONG</button>
              <button className="result-btn btn-skip" onClick={onClose}>SKIP</button>
            </div>
            <div className="modal-footer">
              <button className="confirm-btn" onClick={onApplyBets}>APPLY SCORES</button>
              <button className="close-btn" onClick={onClose}>CANCEL</button>
            </div>
            {answered && <span className="sr-only">{result}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

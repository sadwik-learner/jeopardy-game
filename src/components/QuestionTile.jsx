import React from 'react';

export default function QuestionTile({ points, category, color, used, exploding, onClick }) {
  return (
    <div
      className={`tile${used ? ' used' : ''}${exploding ? ' explode' : ''}`}
      style={{ '--tile-color': color }}
      onClick={onClick}
    >
      <span className="tile-pts">{points}<span className="tile-pts-unit">PTS</span></span>
    </div>
  );
}

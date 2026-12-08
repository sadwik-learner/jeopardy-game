import React from 'react';

export default function Confetti({ pieces }) {
  return pieces.map((piece) => (
    <div
      className="confetti-piece"
      key={piece.id}
      style={{
        left: piece.left,
        top: '-20px',
        background: piece.color,
        width: '10px',
        height: '10px',
        animation: `fall ${piece.duration} linear forwards`,
      }}
    />
  ));
}

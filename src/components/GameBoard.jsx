import React from 'react';
import CategoryHeader from './CategoryHeader.jsx';
import QuestionTile from './QuestionTile.jsx';

export default function GameBoard({
  categories,
  points,
  categoryColors,
  isCustomGame,
  usedTiles,
  explodingTile,
  onSelectTile,
}) {
  return (
    <div
      className={isCustomGame ? 'board dynamic-game-board' : 'board'}
      style={{ '--board-columns': categories.length }}
    >
      {categories.map((category) => (
        <CategoryHeader
          key={category}
          category={category}
          color={categoryColors[category]}
          custom={isCustomGame}
        />
      ))}
      {points.map((pointValue, pointIndex) => categories.map((category, categoryIndex) => {
        const key = `${categoryIndex}_${pointIndex}`;
        return (
          <QuestionTile
            key={key}
            points={pointValue}
            category={category}
            color={categoryColors[category]}
            used={usedTiles.has(key)}
            exploding={explodingTile === key}
            onClick={() => onSelectTile(key, category, pointIndex)}
          />
        );
      }))}
    </div>
  );
}

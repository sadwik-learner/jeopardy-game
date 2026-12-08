import React, { useState } from 'react';

const COUNT_OPTIONS = Array.from({ length: 7 }, (_, index) => index + 2);

function defaultPointValues(questionCount) {
  if (questionCount === 5) return [100, 150, 200, 250, 300];
  return Array.from({ length: questionCount }, (_, index) => (index + 1) * 100);
}

function createId(prefix) {
  const value = globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}_${value}`;
}

export default function GameConfiguration({ onBack, onContinue, initialConfiguration }) {
  const [gameId] = useState(() => initialConfiguration?.id || createId('game'));
  const [categoryIds] = useState(() => Array.from({ length: 8 }, (_, index) => (
    initialConfiguration?.categories[index]?.id || createId('category')
  )));
  const [gameName, setGameName] = useState(() => initialConfiguration?.name || '');
  const [categoryCount, setCategoryCount] = useState(
    () => initialConfiguration?.categories.length || 5,
  );
  const [questionCount, setQuestionCount] = useState(
    () => initialConfiguration?.pointValues.length || 5,
  );
  const [pointValues, setPointValues] = useState(() => (
    initialConfiguration?.pointValues.map(String) || defaultPointValues(5).map(String)
  ));
  const [categoryNames, setCategoryNames] = useState(() => (
    Array.from({ length: 8 }, (_, index) => initialConfiguration?.categories[index]?.name || '')
  ));
  const [errors, setErrors] = useState([]);

  const changeCategoryCount = (nextCount) => {
    setCategoryCount(nextCount);
  };

  const changeQuestionCount = (nextCount) => {
    const defaults = defaultPointValues(questionCount);
    const hasCustomPoints = pointValues.length !== defaults.length
      || pointValues.some((value, index) => Number(value) !== defaults[index]);
    if (hasCustomPoints && !window.confirm(
      'Changing the number of questions will reset your customized point values. Continue?',
    )) return;

    setQuestionCount(nextCount);
    setPointValues(defaultPointValues(nextCount).map(String));
  };

  const validate = () => {
    const nextErrors = [];
    if (!gameName.trim()) nextErrors.push('Enter a game name.');

    const numericPoints = pointValues.map((value) => Number(value));
    if (numericPoints.some((value) => !Number.isInteger(value) || value <= 0)) {
      nextErrors.push('Every point value must be a positive whole number.');
    } else if (new Set(numericPoints).size !== numericPoints.length) {
      nextErrors.push('Point values must not contain duplicates.');
    }

    const trimmedNames = categoryNames.slice(0, categoryCount).map((name) => name.trim());
    if (trimmedNames.some((name) => !name)) {
      nextErrors.push('Enter a name for every category.');
    }
    const normalizedNames = trimmedNames.filter(Boolean).map((name) => name.toLocaleLowerCase());
    if (new Set(normalizedNames).size !== normalizedNames.length) {
      nextErrors.push('Category names must be unique, ignoring capitalization.');
    }

    setErrors(nextErrors);
    return nextErrors.length === 0;
  };

  const continueToMatrix = (event) => {
    event.preventDefault();
    if (!validate()) return;

    onContinue({
      ...initialConfiguration,
      id: gameId,
      name: gameName.trim(),
      categoryCount,
      questionsPerCategory: questionCount,
      pointValues: pointValues.map(Number),
      categories: categoryNames.slice(0, categoryCount).map((name, index) => ({
        id: categoryIds[index],
        name: name.trim(),
      })),
    });
  };

  return (
    <div className="game-selection-screen game-configuration-screen">
      <form className="game-selection-box game-configuration-box" onSubmit={continueToMatrix} noValidate>
        <div className="game-selection-title">NEW GAME CONFIGURATION</div>
        <div className="game-selection-subtitle">BUILD YOUR JEOPARDY BOARD</div>

        <div className="configuration-field">
          <label htmlFor="dynamic-game-name">GAME NAME</label>
          <input
            id="dynamic-game-name"
            className="setup-team-input"
            value={gameName}
            onChange={(event) => setGameName(event.target.value)}
            placeholder="Enter a game name"
            maxLength={80}
          />
        </div>

        <div className="configuration-counts">
          <div className="configuration-field">
            <label htmlFor="dynamic-category-count">NUMBER OF CATEGORIES</label>
            <select
              id="dynamic-category-count"
              className="configuration-select"
              value={categoryCount}
              onChange={(event) => changeCategoryCount(Number(event.target.value))}
            >
              {COUNT_OPTIONS.map((count) => <option key={count} value={count}>{count}</option>)}
            </select>
          </div>
          <div className="configuration-field">
            <label htmlFor="dynamic-question-count">QUESTIONS PER CATEGORY</label>
            <select
              id="dynamic-question-count"
              className="configuration-select"
              value={questionCount}
              onChange={(event) => changeQuestionCount(Number(event.target.value))}
            >
              {COUNT_OPTIONS.map((count) => <option key={count} value={count}>{count}</option>)}
            </select>
          </div>
        </div>

        <section className="configuration-section">
          <h2>POINT VALUES</h2>
          <p className="configuration-help">
            Values must be positive whole numbers with no duplicates. Changing question count resets custom values and asks for confirmation.
          </p>
          <div className="point-values-grid">
            {pointValues.map((value, index) => (
              <div className="configuration-field point-value-field" key={`points-${index}`}>
                <label htmlFor={`point-value-${index}`}>QUESTION {index + 1}</label>
                <input
                  id={`point-value-${index}`}
                  className="setup-team-input"
                  type="number"
                  min="1"
                  step="1"
                  value={value}
                  onChange={(event) => setPointValues((current) => current.map(
                    (point, pointIndex) => pointIndex === index ? event.target.value : point,
                  ))}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="configuration-section">
          <h2>CATEGORY NAMES</h2>
          <p className="configuration-help">Category names are required and must be unique.</p>
          <div className="category-names-grid">
            {categoryNames.slice(0, categoryCount).map((name, index) => (
              <div className="configuration-field" key={`category-${index}`}>
                <label htmlFor={`category-name-${index}`}>CATEGORY {index + 1}</label>
                <input
                  id={`category-name-${index}`}
                  className="setup-team-input"
                  value={name}
                  onChange={(event) => setCategoryNames((current) => current.map(
                    (categoryName, categoryIndex) => categoryIndex === index
                      ? event.target.value
                      : categoryName,
                  ))}
                  placeholder={`Category ${index + 1}`}
                  maxLength={40}
                />
              </div>
            ))}
          </div>
        </section>

        {errors.length > 0 && (
          <div className="configuration-errors" role="alert">
            <strong>CHECK YOUR CONFIGURATION</strong>
            <ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul>
          </div>
        )}

        <div className="configuration-actions">
          <button type="button" className="action-bar-btn gold" onClick={onBack}>BACK TO DYNAMIC GAMES</button>
          <button type="submit" className="start-btn">CONTINUE TO QUESTION MATRIX</button>
        </div>
      </form>
    </div>
  );
}

import React, { useEffect, useState } from 'react';

function createQuestionId() {
  const value = globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `question_${value}`;
}

function createMatrix(configuration, initialCategories = null) {
  if (initialCategories?.every((category) => Array.isArray(category.questions))) {
    return initialCategories.map((category) => ({
      ...category,
      questions: category.questions.map((question) => ({ ...question })),
    }));
  }
  return configuration.categories.map((category) => ({
    ...category,
    questions: configuration.pointValues.map((points) => ({
      id: createQuestionId(),
      categoryId: category.id,
      points,
      question: '',
      answer: '',
    })),
  }));
}

function reconcileMatrix(matrix, configuration) {
  return configuration.categories.map((category) => {
    const previousCategory = matrix.find((item) => item.id === category.id);
    return {
      ...category,
      questions: configuration.pointValues.map((points, index) => {
        const previousQuestion = previousCategory?.questions.find((item) => item.points === points)
          ?? previousCategory?.questions[index];
        return previousQuestion
          ? { ...previousQuestion, categoryId: category.id, points }
          : {
            id: createQuestionId(),
            categoryId: category.id,
            points,
            question: '',
            answer: '',
          };
      }),
    };
  });
}

export default function QuestionMatrixEditor({ configuration, initialCategories, onBack, onSave }) {
  const [matrix, setMatrix] = useState(() => createMatrix(configuration, initialCategories));
  const [activeCell, setActiveCell] = useState(null);
  const [questionDraft, setQuestionDraft] = useState('');
  const [answerDraft, setAnswerDraft] = useState('');
  const [validationMessage, setValidationMessage] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    setMatrix((current) => reconcileMatrix(current, configuration));
  }, [configuration]);

  const totalQuestions = configuration.categories.length * configuration.pointValues.length;
  const completedQuestions = matrix.reduce((total, category) => (
    total + category.questions.filter((item) => item.question.trim() && item.answer.trim()).length
  ), 0);

  const openCell = (categoryId, questionIndex) => {
    const category = matrix.find((item) => item.id === categoryId);
    const question = category.questions[questionIndex];
    setActiveCell({ categoryId, questionIndex });
    setQuestionDraft(question.question);
    setAnswerDraft(question.answer);
    setValidationMessage('');
    setSaveMessage('');
  };

  const saveQuestion = (event) => {
    event.preventDefault();
    if (!questionDraft.trim() || !answerDraft.trim()) {
      setValidationMessage('Enter both a question and an answer before saving.');
      return;
    }

    setMatrix((current) => current.map((category) => (
      category.id === activeCell.categoryId
        ? {
          ...category,
          questions: category.questions.map((question, index) => (
            index === activeCell.questionIndex
              ? {
                ...question,
                question: questionDraft.trim(),
                answer: answerDraft.trim(),
              }
              : question
          )),
        }
        : category
    )));
    setSaveMessage('');
    setActiveCell(null);
  };

  const saveGame = () => {
    if (completedQuestions !== totalQuestions) {
      setSaveMessage('Complete every question and answer before saving this game.');
      return;
    }
    setSaveMessage('');
    onSave({ ...configuration, categories: matrix });
  };

  const activeCategory = activeCell
    ? matrix.find((category) => category.id === activeCell.categoryId)
    : null;
  const activeQuestion = activeCategory?.questions[activeCell?.questionIndex];

  return (
    <div className="game-selection-screen matrix-screen">
      <div className="game-selection-box matrix-box">
        <div className="game-selection-title">QUESTION MATRIX</div>
        <div className="game-selection-subtitle">{configuration.name}</div>
        <div className="matrix-progress" aria-live="polite">
          {completedQuestions} / {totalQuestions} questions completed
        </div>

        <div className="matrix-scroll">
          <table className="question-matrix">
            <thead>
              <tr>
                <th scope="col">POINTS</th>
                {configuration.categories.map((category, index) => (
                  <th
                    scope="col"
                    className={`matrix-category matrix-category-${index % 5}`}
                    key={category.id}
                  >{category.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {configuration.pointValues.map((points, questionIndex) => (
                <tr key={`${points}-${questionIndex}`}>
                  <th scope="row" className="matrix-points">{points} PTS</th>
                  {matrix.map((category) => {
                    const item = category.questions[questionIndex];
                    const complete = Boolean(item.question.trim() && item.answer.trim());
                    return (
                      <td key={category.id}>
                        <button
                          className={`matrix-cell-button${complete ? ' complete' : ' incomplete'}`}
                          onClick={() => openCell(category.id, questionIndex)}
                          aria-label={`${complete ? 'Edit' : 'Add'} question for ${category.name}, ${points} points`}
                        >
                          <span className="matrix-cell-status">{complete ? '✓ COMPLETE' : '+ ADD QUESTION'}</span>
                          {complete && <span className="matrix-cell-preview">{item.question}</span>}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {completedQuestions === totalQuestions && (
          <div className="matrix-complete-message" role="status">
            All questions and answers are complete. This template is ready to save.
          </div>
        )}
        {saveMessage && <div className="configuration-errors" role="alert">{saveMessage}</div>}

        <div className="configuration-actions">
          <button className="action-bar-btn gold" onClick={onBack}>BACK TO CONFIGURATION</button>
          <button className="start-btn" onClick={saveGame}>SAVE GAME</button>
        </div>
      </div>

      {activeCell && activeCategory && activeQuestion && (
        <div className="modal-overlay open" role="presentation">
          <form
            className="modal matrix-question-modal"
            style={{ '--modal-color': 'var(--neon-purple)' }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="matrix-editor-title"
            onSubmit={saveQuestion}
          >
            <div className="modal-top">
              <div>
                <div className="modal-cat-badge">{activeCategory.name}</div>
              </div>
              <div className="modal-pts-badge">{activeQuestion.points} PTS</div>
            </div>
            <h2 className="matrix-editor-title" id="matrix-editor-title">
              {activeQuestion.question ? 'EDIT QUESTION' : 'ADD QUESTION'}
            </h2>
            <label className="matrix-editor-label" htmlFor="matrix-question">QUESTION</label>
            <textarea
              id="matrix-question"
              className="qedit-input matrix-editor-input"
              value={questionDraft}
              onChange={(event) => setQuestionDraft(event.target.value)}
              rows="4"
              autoFocus
            />
            <label className="matrix-editor-label" htmlFor="matrix-answer">ANSWER</label>
            <textarea
              id="matrix-answer"
              className="qedit-input matrix-editor-input"
              value={answerDraft}
              onChange={(event) => setAnswerDraft(event.target.value)}
              rows="3"
            />
            {validationMessage && <div className="configuration-errors" role="alert">{validationMessage}</div>}
            <div className="modal-footer">
              <button className="confirm-btn" type="submit">SAVE QUESTION</button>
              <button className="close-btn" type="button" onClick={() => setActiveCell(null)}>CANCEL</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

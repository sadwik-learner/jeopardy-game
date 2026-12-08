import React from 'react';
import { CAT_ICONS } from '../data/questions.js';

export default function QuestionEditor({
  open,
  questions,
  categories,
  points,
  categoryColors,
  onChange,
  onSave,
  onClose,
}) {
  if (!open) return null;
  return (
    <div className="modal-overlay open">
      <div className="qedit-box">
        <button className="qedit-close" onClick={onClose}>X</button>
        <div className="qedit-title">DEV MODE: EDIT DATA</div>
        <div>
          {categories.map((category) => (
            <section key={category}>
              <div className="qedit-cat-label" style={{ color: categoryColors[category] }}>
                {CAT_ICONS[category] || '◆'} {category.toUpperCase()}
              </div>
              {questions[category].map((item, pointIndex) => (
                <div className="qedit-item" style={{ borderLeftColor: categoryColors[category] }} key={`${category}-${pointIndex}`}>
                  <div className="qedit-item-label">{points[pointIndex]} PTS</div>
                  <input
                    className="qedit-input"
                    placeholder="Q"
                    value={item.q}
                    onChange={(event) => onChange(category, pointIndex, 'q', event.target.value)}
                  />
                  <input
                    className="qedit-input"
                    placeholder="A"
                    value={item.a}
                    onChange={(event) => onChange(category, pointIndex, 'a', event.target.value)}
                  />
                </div>
              ))}
            </section>
          ))}
        </div>
        <button className="qedit-save-btn" onClick={onSave}>SAVE TO MEMORY</button>
      </div>
    </div>
  );
}

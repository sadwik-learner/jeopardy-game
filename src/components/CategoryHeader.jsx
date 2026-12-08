import React from 'react';
import { CAT_CSS, CAT_ICONS } from '../data/questions.js';

export default function CategoryHeader({ category, color, custom }) {
  const name = typeof category === 'string' ? category : category.name;
  const categoryClass = custom ? null : CAT_CSS[name];
  return (
    <div
      className={`cat-header${categoryClass ? ` ${categoryClass}` : ' dynamic-cat-header'}`}
      style={categoryClass ? undefined : { '--dynamic-cat-color': color }}
    >
      <span className="cat-icon">{CAT_ICONS[name] || '◆'}</span>
      <span>{name.toUpperCase()}</span>
    </div>
  );
}

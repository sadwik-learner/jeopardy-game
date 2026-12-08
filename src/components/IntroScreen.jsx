import React, { useEffect, useRef, useState } from 'react';
import { playChiptune, playKeySound, stopChiptune, unlockAudio } from '../audio.js';

const TITLE = 'DOUBLE DOWN JEOPARDY';

export default function IntroScreen({ onStart }) {
  const [text, setText] = useState('');
  const [promptVisible, setPromptVisible] = useState(false);
  const [decoVisible, setDecoVisible] = useState(false);
  const [clickable, setClickable] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const titleRef = useRef(null);
  const timers = useRef(new Set());

  useEffect(() => {
    let index = 0;
    const later = (callback, delay) => {
      const timer = window.setTimeout(() => {
        timers.current.delete(timer);
        callback();
      }, delay);
      timers.current.add(timer);
    };
    later(() => setDecoVisible(true), 200);
    later(() => {
      const tick = () => {
        if (index < TITLE.length) {
          setText(TITLE.slice(0, index + 1));
          playKeySound();
          index += 1;
          later(tick, 100);
          return;
        }
        let flashes = 0;
        const flashTimer = window.setInterval(() => {
          if (titleRef.current) {
            titleRef.current.style.opacity = titleRef.current.style.opacity === '0' ? '1' : '0';
          }
          flashes += 1;
          if (flashes >= 6) {
            window.clearInterval(flashTimer);
            if (titleRef.current) titleRef.current.style.opacity = '1';
            later(() => {
              setPromptVisible(true);
              setClickable(true);
            }, 200);
          }
        }, 110);
        timers.current.add(flashTimer);
      };
      tick();
    }, 500);
    return () => {
      timers.current.forEach((timer) => {
        window.clearTimeout(timer);
        window.clearInterval(timer);
      });
      timers.current.clear();
    };
  }, []);

  const handleClick = () => {
    unlockAudio();
    if (!clickable) {
      setText(TITLE);
      setPromptVisible(true);
      setDecoVisible(true);
      setClickable(true);
      playChiptune();
      return;
    }
    stopChiptune();
    setLeaving(true);
    const timer = window.setTimeout(onStart, 300);
    timers.current.add(timer);
  };

  return (
    <div
      id="introScreen"
      onClick={handleClick}
      style={leaving ? { animation: 'fadeOut 0.3s ease forwards' } : undefined}
    >
      <div className={`intro-decoration${decoVisible ? ' visible' : ''}`}>
        {Array.from({ length: 5 }, (_, index) => <div className="deco-block" key={index} />)}
      </div>
      <div className="intro-title" ref={titleRef}>
        <span className="intro-line">{text}</span>
      </div>
      <div className={`intro-sub${promptVisible ? ' visible' : ''}`}>-- CLICK TO START --</div>
    </div>
  );
}

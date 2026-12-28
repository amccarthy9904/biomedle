import React, { useMemo, useRef, useState } from 'react';
import { COUNTRIES } from '../../game/countries';
import { resolveGuess, suggest } from '../../game/logic';
import { AVAILABLE } from '../../game/answerPool';

const GuessInput = ({ onGuess, guessed, disabled, busy, waitingText = 'Loading today’s country…' }) => {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  // Countries with data first, so "no data yet" entries never crowd out playable ones.
  const suggestions = useMemo(() => {
    const all = suggest(text, COUNTRIES, 12, guessed);
    return [...all.filter((c) => AVAILABLE.has(c.key)), ...all.filter((c) => !AVAILABLE.has(c.key))].slice(0, 6);
  }, [text, guessed]);

  const submit = (key) => {
    if (!key) {
      setError(text.trim() ? `“${text.trim()}” isn’t in the country list.` : 'Type a country name.');
      return;
    }
    if (guessed.includes(key)) {
      setError('You already guessed that one.');
      return;
    }
    if (!AVAILABLE.has(key)) {
      const name = COUNTRIES.find((c) => c.key === key)?.name || key;
      setError(`We don’t have biome data for ${name} yet, so it can’t be the answer. That didn’t use a guess.`);
      setText('');
      setOpen(false);
      return;
    }
    setText('');
    setOpen(false);
    setError('');
    onGuess(key);
    inputRef.current?.focus();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (busy) return;
      const exact = resolveGuess(text, COUNTRIES);
      if (exact) submit(exact);
      else if (open && suggestions[active]) submit(suggestions[active].key);
      else submit(null);
    }
  };

  const showList = open && suggestions.length > 0 && !disabled;

  return (
    <div className="guess-input">
      <div className="guess-input__row">
        <div className="combobox">
          <input
            ref={inputRef}
            type="text"
            value={text}
            disabled={disabled}
            placeholder={disabled ? waitingText : 'Type a country…'}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            role="combobox"
            aria-label="Guess a country"
            aria-expanded={showList}
            aria-controls="country-suggestions"
            aria-activedescendant={showList ? `suggestion-${active}` : undefined}
            onChange={(e) => {
              setText(e.target.value);
              setOpen(true);
              setActive(0);
              setError('');
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 120)}
            onKeyDown={onKeyDown}
          />
          {showList && (
            <ul className="combobox__list" id="country-suggestions" role="listbox">
              {suggestions.map((c, i) => (
                <li
                  key={c.key}
                  id={`suggestion-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={`${i === active ? 'is-active' : ''} ${AVAILABLE.has(c.key) ? '' : 'is-unavailable'}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    submit(c.key);
                  }}
                  onMouseEnter={() => setActive(i)}
                >
                  {c.name}
                  {!AVAILABLE.has(c.key) && <span className="tag">no data yet</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          type="button"
          className="btn btn--primary"
          disabled={disabled || busy}
          onClick={() => {
            const exact = resolveGuess(text, COUNTRIES);
            submit(exact || (suggestions.length === 1 ? suggestions[0].key : null));
          }}
        >
          {busy ? 'Checking…' : 'Guess'}
        </button>
      </div>
      <p className="guess-input__error" role="alert">
        {error}
      </p>
    </div>
  );
};

export default GuessInput;

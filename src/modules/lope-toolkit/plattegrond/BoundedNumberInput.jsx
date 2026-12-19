import React, { useEffect, useState } from 'react';
import { parseBoundedNumber } from './plannerUtils.js';

const formatValue = (value) => value === undefined || value === null ? '' : String(value);

/**
 * Numeriek invoerveld met een lokale draft. Tippen, wissen en tussentijds
 * ongeldige waarden veranderen de planner-state niet. Alleen een geldige
 * waarde op Enter of blur wordt gecommit.
 */
export const BoundedNumberInput = ({
  value,
  min,
  max,
  step = 'any',
  onCommit,
  onInvalid,
  className,
  onKeyDown,
  ...inputProps
}) => {
  const [draft, setDraft] = useState(() => formatValue(value));

  // Synchroniseer externe wijzigingen (bijvoorbeeld slepen op de canvas),
  // maar niet bij elke keystroke: de parent-value blijft dan immers gelijk.
  useEffect(() => {
    setDraft(formatValue(value));
  }, [value]);

  const commit = () => {
    const parsed = parseBoundedNumber(draft, { min, max });
    if (parsed === null) {
      setDraft(formatValue(value));
      onInvalid?.(draft);
      return false;
    }
    setDraft(String(parsed));
    if (parsed !== value) onCommit?.(parsed);
    return true;
  };

  return (
    <input
      {...inputProps}
      type="number"
      min={min}
      max={max}
      step={step}
      value={draft}
      className={className}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === 'Enter') {
          event.preventDefault();
          commit();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          setDraft(formatValue(value));
        }
      }}
    />
  );
};

export default BoundedNumberInput;

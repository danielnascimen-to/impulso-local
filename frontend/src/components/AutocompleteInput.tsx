import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { filterSuggestions } from '../utils/filterHelpers';

interface AutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect?: (value: string) => void;
  options?: string[];
  placeholder?: string;
  ariaLabel?: string;
}

export function AutocompleteInput({
  value,
  onChange,
  onSelect,
  options = [],
  placeholder = '',
  ariaLabel = ''
}: AutocompleteInputProps) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(
    () => filterSuggestions(options, value, 8),
    [options, value]
  );

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setHighlighted(-1);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function chooseOption(option: string) {
    onChange(option);
    if (onSelect) {
      onSelect(option);
    }
    setOpen(false);
    setHighlighted(-1);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      setHighlighted(0);
      return;
    }

    if (!open || filtered.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((prev) => (prev <= 0 ? filtered.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && highlighted >= 0) {
      e.preventDefault();
      chooseOption(filtered[highlighted]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setHighlighted(-1);
    }
  }

  return (
    <div className="autocomplete" ref={containerRef}>
      <div className={value ? 'autocomplete-input-wrap has-value' : 'autocomplete-input-wrap'}>
        <input
          type="text"
          role="combobox"
          aria-label={ariaLabel || placeholder}
          aria-expanded={open}
          aria-autocomplete="list"
          placeholder={placeholder}
          value={value}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setHighlighted(-1);
          }}
          onKeyDown={handleKeyDown}
        />
        {value && (
          <button
            type="button"
            className="autocomplete-clear"
            title="Remover este filtro"
            aria-label="Limpar campo"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onChange('');
              if (onSelect) onSelect('');
              setHighlighted(-1);
            }}
          >
            ✕
          </button>
        )}
      </div>

      {open && filtered.length > 0 && (
        <ul className="autocomplete-list" role="listbox">
          <li className="autocomplete-hint">
            {value ? 'Sugestões encontradas' : 'Temas disponíveis'}
          </li>
          {filtered.map((option, index) => (
            <li
              key={option}
              role="option"
              aria-selected={highlighted === index}
              className={
                highlighted === index
                  ? 'autocomplete-item highlighted'
                  : 'autocomplete-item'
              }
              onMouseEnter={() => setHighlighted(index)}
              onMouseDown={(e) => {
                e.preventDefault();
                chooseOption(option);
              }}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

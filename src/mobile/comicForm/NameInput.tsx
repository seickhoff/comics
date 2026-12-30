import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { knownSpelling, lookUpName, type LookupNames, type NameLookup } from "../../comics/domain/nameLookup";
import { KEY } from "../keys.constants";

interface NameInputProps {
  label: string;
  placeholder: string;
  names: LookupNames;
  onAdd: (name: string) => void;
}

/** A name is added by tapping it, by return for the top match, or by moving on. */
export function NameInput({ label, placeholder, names, onAdd }: NameInputProps) {
  const listId = useId();
  const { typed, isOpen, lookup, open, type, add, leave } = useNameInput(names, onAdd);
  const topMatch = typed.trim() ? (lookup.matches[0] ?? lookup.newName) : undefined;
  const isListed = isOpen && (lookup.matches.length > 0 || lookup.newName !== undefined);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== KEY.enter || !typed.trim()) return;
    event.preventDefault();
    add(topMatch ?? typed);
  };

  return (
    <>
      <input
        className="names-row__input"
        role="combobox"
        aria-label={label}
        aria-expanded={isListed}
        aria-controls={listId}
        aria-autocomplete="list"
        value={typed}
        placeholder={placeholder}
        autoCapitalize="words"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        onFocus={open}
        onClick={open}
        onChange={(event) => type(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={leave}
      />
      {isListed && <NameList id={listId} label={label} lookup={lookup} topMatch={topMatch} onPick={add} />}
    </>
  );
}

function useNameInput(names: LookupNames, onAdd: (name: string) => void) {
  const [typed, setTyped] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const add = (text: string) => {
    const name = knownSpelling([...names.known, ...names.chosen], text);
    if (name) onAdd(name);
    setTyped("");
    setIsOpen(false);
  };
  const type = (text: string) => {
    setTyped(text);
    setIsOpen(true);
  };
  return {
    typed,
    isOpen,
    lookup: lookUpName(names, typed),
    open: () => setIsOpen(true),
    type,
    add,
    leave: () => add(typed),
  };
}

interface NameListProps {
  id: string;
  label: string;
  lookup: NameLookup;
  topMatch?: string;
  onPick: (name: string) => void;
}

function NameList({ id, label, lookup, topMatch, onPick }: NameListProps) {
  const list = useRef<HTMLDivElement>(null);
  const { matches, newName } = lookup;

  // Moves the field to the top of the form, so the keyboard does not cover the names.
  useLayoutEffect(() => list.current?.parentElement?.scrollIntoView({ block: "start" }), []);

  const option = (name: string, text: string) => (
    <button
      type="button"
      key={text}
      className="row-item name-list__option"
      role="option"
      tabIndex={-1}
      aria-selected={name === topMatch}
      onClick={() => onPick(name)}
    >
      {text}
    </button>
  );
  return (
    <div ref={list} id={id} className="name-list" role="listbox" aria-label={label} onMouseDown={keepFocus}>
      {matches.map((name) => option(name, name))}
      {newName && option(newName, `Add “${newName}”`)}
    </div>
  );
}

/** Tapping a name would otherwise leave the field first, adding the half-typed text. */
function keepFocus(event: MouseEvent) {
  event.preventDefault();
}

import Select from "react-select/creatable";
import { knownSpelling, lookUpName, matchesName } from "../comics/domain/nameLookup";

interface NameOption {
  value: string;
  label: string;
}

interface NamesSelectProps {
  names: string[];
  suggestions: string[];
  onChange: (names: string[]) => void;
  placeholder: string;
  /** An extra choice above the names, such as clearing them all. */
  leadingOption?: NameOption;
}

const toOption = (name: string): NameOption => ({ value: name, label: name });

/** Picks people such as a comic's writers, or adds someone new. */
export function NamesSelect({ names, suggestions, onChange, placeholder, leadingOption }: NamesSelectProps) {
  const lookUp = (typed: string) => lookUpName({ known: suggestions, chosen: names }, typed);
  return (
    <Select<NameOption, true>
      isMulti
      isClearable
      options={[...(leadingOption ? [leadingOption] : []), ...suggestions.map(toOption)]}
      value={names.map(toOption)}
      onChange={(selected) => onChange([...new Set(selected.map(({ value }) => value))])}
      filterOption={({ label, data }, typed) => "__isNew__" in data || matchesName(label, typed)}
      isValidNewOption={(typed) => lookUp(typed).newName !== undefined}
      getNewOptionData={(typed) => {
        const name = knownSpelling([...suggestions, ...names], typed);
        return { value: name, label: `Create "${name}"`, __isNew__: true } as NameOption;
      }}
      placeholder={placeholder}
    />
  );
}

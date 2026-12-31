import type { FormEvent } from "react";
import { ComicCover } from "../../components/ComicCover";
import { CoverPhotoPicker } from "../coverPhoto/CoverPhotoPicker";
import { Group, SwitchRow } from "../List";
import { Sheet } from "../Sheet";
import { ComicGroup, CreatorsGroup, IssueGroup, ValueGroup } from "./ComicGroups";
import { VersionGroup } from "./VersionGroup";
import { useComicSheet, type ComicSheetForm, type ComicSheetOptions } from "./useComicSheet";

const COMMENT_ROWS = 3;

interface ComicSheetProps extends ComicSheetOptions {
  onClose: () => void;
}

/** Adds a comic or a run of them, edits one, or edits many at once. */
export function ComicSheet({ onClose, ...options }: ComicSheetProps) {
  const form = useComicSheet(options);
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    form.save();
  };

  return (
    <Sheet
      full
      title={form.title}
      onClose={onClose}
      action={{ label: form.saveLabel, run: form.save, disabled: !form.canSave }}
    >
      <form onSubmit={onSubmit}>
        {form.isBatch && (
          <p className="sheet__note">
            Only what you change is saved to the {form.batchCount} selected comics. To clear a text field, type one
            space.
          </p>
        )}
        {!form.isBatch && <ComicCover comic={form.comic} />}
        {!form.isBatch && !form.isRun && (
          <CoverPhotoPicker onKeep={(coverId) => form.handleChange("coverId", coverId)} />
        )}
        <ComicGroup form={form} />
        <IssueGroup form={form} />
        <VersionGroup form={form} />
        <ValueGroup form={form} />
        <CreatorsGroup form={form} />
        <CommentsGroup form={form} />
        {/* Lets the keyboard's return key save. */}
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}

function CommentsGroup({ form }: { form: ComicSheetForm }) {
  return (
    <Group title="Comments">
      <textarea
        className="field-row__area"
        aria-label="Comments"
        rows={COMMENT_ROWS}
        value={form.comic.comments ?? ""}
        placeholder={form.emptyHint ?? "Anything worth noting"}
        onChange={(event) => form.handleChange("comments", event.target.value)}
      />
      {form.isBatch && (
        <SwitchRow label="Add to existing comments" checked={form.appendComments} onChange={form.setAppendComments} />
      )}
    </Group>
  );
}

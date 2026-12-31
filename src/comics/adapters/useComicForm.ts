import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { useComicFormOptions } from "../../hooks/useComicFormOptions";
import type { ComicBook } from "../../interfaces/ComicBook";
import { calculateBulkAddCount, generateBulkComics } from "../../utils/bulkComicGenerator";
import { getEmptyComic } from "../../utils/comicDefaults";
import type { Credit } from "../domain/credits";
import { canSplit } from "../domain/splitting";

export const FORM_MODE = { add: "add", edit: "edit" } as const;
export type FormMode = (typeof FORM_MODE)[keyof typeof FORM_MODE];

export interface ComicSubmission {
  readonly comic: ComicBook;
  readonly isLastInRun: boolean;
  readonly appendsComments: boolean;
}

export interface ComicFormOptions {
  readonly mode: FormMode;
  readonly existingComics: ComicBook[];
  readonly initialComic?: ComicBook;
  /** Gives one copy its own row. Only for editing a single comic. */
  readonly onSplit?: (comic: ComicBook) => void;
  readonly onSubmit: (submission: ComicSubmission) => void;
}

type FieldValue = string | number | Credit[];

const NOTICE = {
  added: { title: "Comic Added", body: "Successfully added to your collection.", bg: "success" },
  updated: { title: "Comic Updated", body: "Changes saved successfully.", bg: "info" },
};
const RUN_FAILED = "Failed to generate bulk comics.";
const RUN_REFUSED_TITLE = "Check the issues";

/** What the comic form does, shared by the desktop form and the phone sheet. */
export function useComicForm({ mode, existingComics, initialComic, onSubmit, onSplit }: ComicFormOptions) {
  const { addToast } = useToast();
  const options = useComicFormOptions(existingComics);
  const { startOver, ...draft } = useComicDraft(initialComic);
  const isRun = mode === FORM_MODE.add && !!draft.endingIssue && !!draft.comic.issue;

  const submit = () => {
    const { submissions, notice } = isRun ? submitRun(draft) : submitOne[mode](draft);
    submissions.forEach(onSubmit);
    if (mode === FORM_MODE.add && submissions.length > 0) startOver();
    addToast(notice);
  };

  const bulkAddCount = isRun ? calculateBulkAddCount(draft.comic.issue ?? "", draft.endingIssue) : 0;
  const split = onSplit && canSplit(draft.comic) ? () => onSplit(draft.comic as ComicBook) : undefined;
  return { ...draft, options, bulkAddCount, submit, split };
}

type Draft = Pick<ReturnType<typeof useComicDraft>, "comic" | "endingIssue" | "appendComments">;

interface Outcome {
  /** Empty when the draft was refused. */
  readonly submissions: readonly ComicSubmission[];
  readonly notice: { title: string; body: string; bg: string };
}

const submitOne: Record<FormMode, (draft: Draft) => Outcome> = {
  add: ({ comic }) => ({
    submissions: [{ comic: comic as ComicBook, isLastInRun: false, appendsComments: false }],
    notice: NOTICE.added,
  }),
  edit: ({ comic, appendComments }) => ({
    submissions: [{ comic: comic as ComicBook, isLastInRun: false, appendsComments: appendComments }],
    notice: NOTICE.updated,
  }),
};

function submitRun({ comic, endingIssue }: Draft): Outcome {
  const { comics = [], error = RUN_FAILED } = generateBulkComics(comic, comic.issue ?? "", endingIssue);
  if (comics.length === 0) return { submissions: [], notice: { title: RUN_REFUSED_TITLE, body: error, bg: "danger" } };
  const lastIndex = comics.length - 1;
  return {
    submissions: comics.map((member, index) => ({
      comic: member,
      isLastInRun: index === lastIndex,
      appendsComments: false,
    })),
    notice: { title: "Comics Added", body: `Successfully added ${comics.length} comics.`, bg: "success" },
  };
}

function useComicDraft(initialComic: ComicBook | undefined) {
  const [comic, setComic] = useState<Partial<ComicBook>>(() => initialComic ?? getEmptyComic());
  const [endingIssue, setEndingIssue] = useState("");
  const [appendComments, setAppendComments] = useState(false);

  useEffect(() => {
    if (initialComic) setComic(initialComic);
  }, [initialComic]);

  return {
    comic,
    handleChange: (key: keyof ComicBook, value: FieldValue) => setComic((now) => ({ ...now, [key]: value })),
    endingIssue,
    setEndingIssue,
    appendComments,
    setAppendComments,
    startOver: () => {
      setComic(getEmptyComic());
      setEndingIssue("");
    },
  };
}

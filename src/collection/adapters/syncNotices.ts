const NOTICE_MS = 8000;

export const OVERWRITTEN_EDITS = {
  title: "Updated from another device",
  body: "This device was out of date, so its last change was not saved. Please make it again.",
  bg: "warning",
  delay: NOTICE_MS,
};

export const DROPPED_EDITS = {
  title: "Updated from another device",
  body: "Edits left unsaved on this device were older than your saved collection, so they were dropped.",
  bg: "warning",
  delay: NOTICE_MS,
};

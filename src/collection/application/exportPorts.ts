export interface TextFile {
  readonly name: string;
  readonly text: string;
}

export interface FileSharer {
  /** The iPhone share sheet, with Save to Files in it. Downloads where files can't be shared. */
  shareFile(file: TextFile): Promise<void>;
  download(file: TextFile): void;
  copy(text: string): Promise<void>;
}

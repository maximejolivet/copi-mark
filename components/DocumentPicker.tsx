import type { RefObject } from "react";

type Props = {
  inputRef: RefObject<HTMLInputElement | null>;
  onPick: (file: File) => void;
};

export default function DocumentPicker({ inputRef, onPick }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="document" className="text-sm font-medium">
        <span className="mr-2 inline-flex size-6 items-center justify-center rounded-md bg-surface text-xs tabular-nums text-fg">1</span>
        Document (image ou PDF)
      </label>
      <input
        id="document"
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = "";
        }}
        className="min-h-11 w-full text-sm text-muted file:mr-3 file:border file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-2 file:font-semibold file:text-white hover:file:bg-accent-hover"
      />
    </div>
  );
}

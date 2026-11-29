export type DeferredCopy = {
  /** Copy the text now; resolves to whether it reached the clipboard. */
  copy: (text: string) => Promise<boolean>;
  /** Give up on the copy without touching the clipboard. */
  cancel: () => void;
};

/**
 * Browsers (Safari especially) only allow clipboard writes during a user gesture,
 * and that permission is gone after awaiting a network request. Call this
 * synchronously in the click/submit handler: it reserves the clipboard write with
 * a pending ClipboardItem, so the text can be decided later, or the copy cancelled.
 *
 * Falls back to execCommand("copy") where the async Clipboard API is missing
 * (e.g. plain-http LAN addresses, which aren't secure contexts).
 */
export const startDeferredCopy = (): DeferredCopy => {
  if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
    return { copy: async (text) => copyWithExecCommand(text), cancel: () => {} };
  }

  let resolveBlob!: (blob: Blob) => void;
  let rejectBlob!: (reason: unknown) => void;
  const blob = new Promise<Blob>((resolve, reject) => {
    resolveBlob = resolve;
    rejectBlob = reject;
  });
  blob.catch(() => {}); // a cancelled copy is not an error

  const written = navigator.clipboard
    .write([new ClipboardItem({ "text/plain": blob })])
    .then(
      () => true,
      () => false,
    );

  return {
    copy: async (text) => {
      resolveBlob(new Blob([text], { type: "text/plain" }));
      return (await written) || copyWithExecCommand(text);
    },
    cancel: () => rejectBlob(new Error("Copy cancelled")),
  };
};

const copyWithExecCommand = (text: string): boolean => {
  const previousFocus = document.activeElement as HTMLElement | null;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  textarea.remove();
  previousFocus?.focus();
  return copied;
};

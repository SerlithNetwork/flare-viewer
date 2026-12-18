function legacyCopy(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  try {
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

export function useCopyToClipboard(resetAfter = 2000) {
  const toast = useToast();
  const copied = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  onScopeDispose(() => {
    clearTimeout(timer);
  });

  async function copy(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else if (!legacyCopy(text)) {
        throw new Error('document.execCommand("copy") was rejected');
      }
    } catch (error) {
      console.error("Failed to copy to the clipboard", error);
      toast.add({
        title: "Could not copy",
        description: "Select the text and copy it manually",
        icon: "i-lucide-circle-x",
        color: "error",
      });
      return false;
    }
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => {
      copied.value = false;
    }, resetAfter);
    return true;
  }

  return { copied, copy };
}

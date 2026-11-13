export function clipFileName(
  danceId: string,
  duration: number,
  aspect: string,
): string {
  return `baila-conmigo-${danceId}-${duration}s-${aspect.replace(":", "x")}.mp4`;
}

export function clipCaption(danceName: string): string {
  const tag = danceName.replace(/\s+/g, "");
  return `Bailando ${danceName} #BailaConmigo #${tag} #danza`;
}

export async function shareVideo(opts: {
  url: string;
  fileName: string;
  title: string;
  text: string;
}): Promise<"shared" | "saved" | "opened" | "aborted"> {
  const file = await fileFromUrl(opts.url, opts.fileName);

  if (file && canShareFiles(file)) {
    try {
      await navigator.share({
        files: [file],
        title: opts.title,
        text: opts.text,
      });
      return "shared";
    } catch (err) {
      if (isAbort(err)) return "aborted";
    }
  }

  if (typeof navigator.share === "function") {
    try {
      await navigator.share({
        title: opts.title,
        text: opts.text,
        url: opts.url,
      });
      return "shared";
    } catch (err) {
      if (isAbort(err)) return "aborted";
    }
  }

  if (file) {
    triggerDownload(file);
    return "saved";
  }
  window.open(opts.url, "_blank", "noopener,noreferrer");
  return "opened";
}

export async function saveVideo(url: string, fileName: string): Promise<boolean> {
  const file = await fileFromUrl(url, fileName);
  if (!file) {
    window.open(url, "_blank", "noopener,noreferrer");
    return false;
  }
  triggerDownload(file);
  return true;
}

export async function shareApp(): Promise<"shared" | "copied" | "aborted"> {
  const url = window.location.href;
  const title = "Baila Conmigo";
  const text =
    "App para crear videos de baile con tu foto. Elige el ritmo y arma el clip.";
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch (err) {
      if (isAbort(err)) return "aborted";
    }
  }
  await navigator.clipboard.writeText(`${text} ${url}`);
  return "copied";
}

export async function copyText(value: string) {
  await navigator.clipboard.writeText(value);
}

async function fileFromUrl(url: string, fileName: string): Promise<File | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const type = blob.type || "video/mp4";
    return new File([blob], fileName, { type });
  } catch {
    return null;
  }
}

function canShareFiles(file: File): boolean {
  try {
    return (
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    );
  } catch {
    return false;
  }
}

function triggerDownload(file: File) {
  const href = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = href;
  a.download = file.name;
  a.rel = "noopener";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 4000);
}

function isAbort(err: unknown): boolean {
  return err instanceof Error && err.name === "AbortError";
}

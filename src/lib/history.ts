import type { AspectRatio, Duration } from "./dances";

const KEY = "baila-conmigo-clips";
const PHOTO_KEY = "baila-conmigo-photo";
const PARTNER_KEY = "baila-conmigo-partner";
const CAST_KEY = "baila-conmigo-cast";
const MAX = 12;

export type Cast = "solo" | "duo";

export type Clip = {
  id: string;
  danceId: string;
  duration: Duration;
  aspectRatio: AspectRatio;
  videoUrl: string;
  thumb: string;
  createdAt: number;
};

export function loadClips(): Clip[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Clip[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((c) => c && typeof c.videoUrl === "string")
      .map((c) => ({
        ...c,
        duration: c.duration === 26 ? 26 : 15,
      }));
  } catch {
    return [];
  }
}

export function saveClip(clip: Clip): Clip[] {
  const next = [clip, ...loadClips().filter((c) => c.id !== clip.id)].slice(
    0,
    MAX,
  );
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function removeClip(id: string): Clip[] {
  const next = loadClips().filter((c) => c.id !== id);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function loadPhoto(): string | null {
  return readPhoto(PHOTO_KEY);
}

export function savePhoto(dataUrl: string) {
  writePhoto(PHOTO_KEY, dataUrl);
}

export function loadPartner(): string | null {
  return readPhoto(PARTNER_KEY);
}

export function savePartner(dataUrl: string) {
  writePhoto(PARTNER_KEY, dataUrl);
}

export function clearPartner() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(PARTNER_KEY);
  } catch {
    /* ignore */
  }
}

export function loadCast(): Cast {
  if (typeof window === "undefined") return "solo";
  try {
    return localStorage.getItem(CAST_KEY) === "duo" ? "duo" : "solo";
  } catch {
    return "solo";
  }
}

export function saveCast(cast: Cast) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CAST_KEY, cast);
  } catch {
    /* ignore */
  }
}

function readPhoto(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(key);
    return v && v.startsWith("data:image/") ? v : null;
  } catch {
    return null;
  }
}

function writePhoto(key: string, dataUrl: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, dataUrl);
  } catch {
    try {
      const slim = loadClips()
        .slice(0, 4)
        .map((c) => ({ ...c, thumb: "" }));
      localStorage.setItem(KEY, JSON.stringify(slim));
      localStorage.setItem(key, dataUrl);
    } catch {
      /* quota plena: la sesión sigue con la foto en memoria */
    }
  }
}

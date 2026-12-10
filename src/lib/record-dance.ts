import type { AspectRatio } from "./dances";

type Motion = {
  rot: number;
  x: number;
  y: number;
  scale: number;
};

const WAVE: Record<string, (t: number) => Motion> = {
  salsa: (t) => wave(t, 1.32, 8, 12, 0, 0.03),
  bachata: (t) => wave(t, 1.85, 5, 8, 4, 0.02),
  cumbia: (t) => wave(t, 0.92, 6, 6, 10, 0.04),
  cueca: (t) => hop(t, 0.7),
  tango: (t) => wave(t, 2.4, 10, 14, 2, 0.04),
  merengue: (t) => wave(t, 0.55, 3, 8, 2, 0.02),
  reggaeton: (t) => wave(t, 0.95, 4, 4, 10, 0.05),
  vals: (t) => wave(t, 2.1, 12, 18, 0, 0.02),
  hiphop: (t) => hop(t, 0.8),
  samba: (t) => wave(t, 0.48, 5, 10, 6, 0.04),
  twist: (t) => twistMotion(t),
};

export async function recordLocalDance(opts: {
  photo: string;
  danceId: string;
  duration: number;
  aspect: AspectRatio;
}): Promise<{ url: string; fileName: string }> {
  const { width, height } = sizeFor(opts.aspect);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo grabar el ensayo.");

  const [floor, figure] = await Promise.all([
    loadImg("/studio-floor.jpg"),
    loadImg(opts.photo),
  ]);

  const stream = canvas.captureStream(30);
  const audio = new AudioContext();
  await audio.resume();
  const dest = audio.createMediaStreamDestination();
  pulseBeat(audio, dest, opts.danceId, opts.duration);
  dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));

  const mime = pickMime();
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };

  const done = new Promise<Blob>((resolve, reject) => {
    recorder.onerror = () => reject(new Error("No se pudo grabar el ensayo."));
    recorder.onstop = () =>
      resolve(new Blob(chunks, { type: recorder.mimeType || "video/webm" }));
  });

  recorder.start(250);
  const started = performance.now();
  const motion = WAVE[opts.danceId] ?? WAVE.salsa;

  await new Promise<void>((resolve) => {
    const draw = (now: number) => {
      const elapsed = (now - started) / 1000;
      paintFrame(ctx, floor, figure, motion(elapsed), width, height);
      if (elapsed >= opts.duration) {
        resolve();
        return;
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });

  if (recorder.state !== "inactive") recorder.stop();
  stream.getTracks().forEach((t) => t.stop());
  void audio.close();

  const blob = await done;
  const ext = blob.type.includes("mp4") ? "mp4" : "webm";
  const fileName = `baila-conmigo-${opts.danceId}-${opts.duration}s-${opts.aspect.replace(":", "x")}.${ext}`;
  return { url: URL.createObjectURL(blob), fileName };
}

function sizeFor(aspect: AspectRatio) {
  if (aspect === "1:1") return { width: 720, height: 720 };
  if (aspect === "16:9") return { width: 1280, height: 720 };
  return { width: 720, height: 1280 };
}

function wave(
  t: number,
  period: number,
  rot: number,
  x: number,
  y: number,
  scale: number,
): Motion {
  const s = Math.sin((t / period) * Math.PI * 2);
  const c = Math.cos((t / period) * Math.PI * 2);
  return {
    rot: s * rot,
    x: s * x,
    y: (1 - c) * 0.5 * y,
    scale: 1 + Math.abs(s) * scale,
  };
}

function hop(t: number, period: number): Motion {
  const p = (t % period) / period;
  const up = Math.sin(p * Math.PI);
  return { rot: (p < 0.5 ? -1 : 1) * 6, x: 0, y: -up * 18, scale: 1 + up * 0.04 };
}

function twistMotion(t: number): Motion {
  const period = 0.55;
  const s = Math.sin((t / period) * Math.PI * 2);
  return {
    rot: s * 22,
    x: s * 6,
    y: Math.abs(s) * 4,
    scale: 1 + Math.abs(s) * 0.03,
  };
}

function paintFrame(
  ctx: CanvasRenderingContext2D,
  floor: HTMLImageElement,
  figure: HTMLImageElement,
  m: Motion,
  width: number,
  height: number,
) {
  ctx.fillStyle = "#0c0b0a";
  ctx.fillRect(0, 0, width, height);
  cover(ctx, floor, width, height);
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, "rgba(12,11,10,0.35)");
  g.addColorStop(0.55, "rgba(12,11,10,0.08)");
  g.addColorStop(1, "rgba(12,11,10,0.72)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  const maxH = height * 0.62;
  const maxW = width * 0.62;
  const ratio = figure.width / Math.max(1, figure.height);
  let dh = maxH;
  let dw = dh * ratio;
  if (dw > maxW) {
    dw = maxW;
    dh = dw / ratio;
  }
  const cx = width / 2 + m.x;
  const cy = height * 0.54 + m.y;
  ctx.save();
  ctx.translate(cx, cy + dh * 0.35);
  ctx.rotate((m.rot * Math.PI) / 180);
  ctx.scale(m.scale, m.scale);
  ctx.translate(-dw / 2, -dh * 0.85);
  round(ctx, 0, 0, dw, dh, 22);
  ctx.clip();
  ctx.drawImage(figure, 0, 0, dw, dh);
  ctx.restore();
}

function cover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
) {
  const r = Math.max(width / img.width, height / img.height);
  const w = img.width * r;
  const h = img.height * r;
  ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
}

function round(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function pulseBeat(
  audio: AudioContext,
  dest: MediaStreamAudioDestinationNode,
  danceId: string,
  duration: number,
) {
  const bpm =
    danceId === "vals" || danceId === "tango" || danceId === "bachata"
      ? 88
      : danceId === "cueca" || danceId === "samba" || danceId === "cumbia" || danceId === "twist"
        ? 128
        : 104;
  const step = 60 / bpm;
  const master = audio.createGain();
  master.gain.value = 0.12;
  master.connect(dest);
  const now = audio.currentTime;
  for (let t = 0; t < duration; t += step) {
    const osc = audio.createOscillator();
    const g = audio.createGain();
    const at = now + t;
    osc.type = "triangle";
    osc.frequency.value = t % (step * 2) < step ? 98 : 146;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.9, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.18);
    osc.connect(g);
    g.connect(master);
    osc.start(at);
    osc.stop(at + 0.2);
  }
}

function pickMime(): string | undefined {
  const types = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4",
  ];
  if (typeof MediaRecorder === "undefined") return undefined;
  return types.find((t) => MediaRecorder.isTypeSupported(t));
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo preparar la toma."));
    img.src = src;
  });
}

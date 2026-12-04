import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  Camera,
  Copy,
  Download,
  FolderOpen,
  FastForward,
  ImagePlus,
  LoaderCircle,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  ASPECTS,
  DANCES,
  DURATIONS,
  danceById,
  type AspectRatio,
  type Duration,
} from "@/lib/dances";
import { loadCast, loadClips, loadPartner, loadPhoto, removeClip, saveCast, saveClip, savePartner, savePhoto, type Cast, type Clip } from "@/lib/history";
import { compressImage } from "@/lib/image";
import {
  extendDanceVideo,
  getAiStatus,
  pollDanceVideo,
  startDanceVideo,
} from "@/lib/imagine-video";
import {
  clipCaption,
  clipFileName,
  copyText,
  saveVideo,
  shareApp,
  shareVideo,
} from "@/lib/share";

type Phase = "idle" | "starting" | "generating" | "done" | "error";

const HINTS = [
  "Animando a tu figura",
  "Marcando los pasos",
  "Moviendo cadera y brazos",
  "Afinando el ritmo",
  "Cerrando la toma",
];

const EXTEND_HINTS = [
  "Siguiendo el mismo ritmo",
  "Sin cortar el paso",
  "Alargando el baile",
  "Moviendo el cuerpo otra vez",
  "Cerrando la continuación",
];

export function Studio() {
  const [cast, setCast] = useState<Cast>("solo");
  const [photo, setPhoto] = useState<string | null>(null);
  const [partner, setPartner] = useState<string | null>(null);
  const [danceId, setDanceId] = useState(DANCES[0].id);
  const [duration, setDuration] = useState<Duration>(15);
  const [aspect, setAspect] = useState<AspectRatio>("9:16");
  const [extra, setExtra] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [hintIndex, setHintIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [aiOn, setAiOn] = useState<boolean | null>(null);
  const [clips, setClips] = useState<Clip[]>([]);
  const [dragOver, setDragOver] = useState<"a" | "b" | null>(null);
  const [reading, setReading] = useState<"a" | "b" | null>(null);
  const [dancing, setDancing] = useState(false);
  const [continuing, setContinuing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const fileBRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const cameraBRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const startedAt = useRef<number>(0);
  const thumbRef = useRef<string | null>(null);

  const dance = useMemo(() => danceById(danceId), [danceId]);
  const busy = phase === "starting" || phase === "generating";
  const duo = cast === "duo";
  const ready = Boolean(photo) && (!duo || Boolean(partner));
  const clipMeta = useRef({ danceId, duration, aspect, photo });
  clipMeta.current = { danceId, duration, aspect, photo };

  useEffect(() => {
    setClips(loadClips());
    const stored = loadPhoto();
    if (stored) setPhoto(stored);
    const storedPartner = loadPartner();
    if (storedPartner) setPartner(storedPartner);
    setCast(loadCast());
    void getAiStatus().then((s) => setAiOn(s.available));
  }, []);

  useEffect(() => {
    if (!busy) return;
    const hints = window.setInterval(
      () => setHintIndex((i) => (i + 1) % HINTS.length),
      4200,
    );
    const tick = window.setInterval(
      () => setElapsed(Math.floor((Date.now() - startedAt.current) / 1000)),
      500,
    );
    return () => {
      window.clearInterval(hints);
      window.clearInterval(tick);
    };
  }, [busy]);

  useEffect(() => {
    if (phase !== "generating" || !requestId) return;
    let cancelled = false;
    let timer: number | undefined;

    const poll = async () => {
      try {
        const result = await pollDanceVideo({ data: { requestId } });
        if (cancelled) return;
        if (result.status === "done") {
          const meta = clipMeta.current;
          setVideoUrl(result.url);
          setPhase("done");
          setClips(
            saveClip({
              id: requestId,
              danceId: meta.danceId,
              duration: meta.duration,
              aspectRatio: meta.aspect,
              videoUrl: result.url,
              thumb: thumbRef.current || meta.photo || "",
              createdAt: Date.now(),
            }),
          );
          toast.success("Tu baile está listo");
          setDancing(true);
          return;
        }
        if (result.status === "failed") {
          setError(result.error);
          setPhase("error");
          toast.error(result.error);
          return;
        }
        if (Date.now() - startedAt.current > 8 * 60 * 1000) {
          setError("Está tardando más de lo habitual. Inténtalo de nuevo.");
          setPhase("error");
          return;
        }
        timer = window.setTimeout(() => void poll(), 4000);
      } catch {
        if (cancelled) return;
        timer = window.setTimeout(() => void poll(), 5000);
      }
    };

    timer = window.setTimeout(() => void poll(), 3500);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [phase, requestId]);

  const onFiles = useCallback(async (slot: "a" | "b", files: FileList | File[] | null) => {
    const file = files?.[0];
    if (!file) return;
    setReading(slot);
    try {
      const dataUrl = await Promise.race([
        compressImage(file),
        new Promise<never>((_, reject) =>
          window.setTimeout(
            () =>
              reject(
                new Error("La foto tardó demasiado. Prueba una más liviana."),
              ),
            15000,
          ),
        ),
      ]);
      if (slot === "a") {
        setPhoto(dataUrl);
        savePhoto(dataUrl);
      } else {
        setPartner(dataUrl);
        savePartner(dataUrl);
      }
      setVideoUrl(null);
      setPhase("idle");
      setError(null);
      setDancing(false);
      toast.success(slot === "a" ? "Primera foto lista" : "Segunda foto lista");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo leer la foto.");
    } finally {
      setReading(null);
    }
  }, []);

  const openPicker = (ref: RefObject<HTMLInputElement | null>) => {
    const el = ref.current;
    if (!el || reading) return;
    el.value = "";
    el.click();
  };

  const handleInput = (slot: "a" | "b", el: HTMLInputElement) => {
    const copy = el.files?.length ? Array.from(el.files) : [];
    el.value = "";
    if (copy.length) void onFiles(slot, copy);
  };

  const generate = useCallback(async () => {
    if (!photo) {
      toast.error("Elige la primera foto.");
      return;
    }
    if (duo && !partner) {
      toast.error("Elige la segunda foto.");
      return;
    }
    setPhase("starting");
    setError(null);
    setVideoUrl(null);
    setDancing(false);
    setHintIndex(0);
    setContinuing(false);
    thumbRef.current = null;
    startedAt.current = Date.now();
    setElapsed(0);
    try {
      const result = await startDanceVideo({
        data: {
          imageDataUrl: photo,
          partnerDataUrl: duo && partner ? partner : undefined,
          danceId,
          duration: 15,
          aspectRatio: aspect,
          extra: extra.trim() || undefined,
        },
      });
      if (!result.ok) {
        setError(result.error);
        setPhase("error");
        toast.error(result.error);
        return;
      }
      setRequestId(result.requestId);
      setPhase("generating");
    } catch {
      setError("No se pudo iniciar el baile. Inténtalo de nuevo.");
      setPhase("error");
    }
  }, [photo, partner, duo, danceId, aspect, extra]);

  const resetTake = () => {
    setVideoUrl(null);
    setPhase("idle");
    setError(null);
    setRequestId(null);
    setContinuing(false);
  };

  const extendDance = useCallback(async () => {
    if (!videoUrl || busy) return;
    const sourceUrl = videoUrl;
    setPhase("starting");
    setError(null);
    setVideoUrl(null);
    setDancing(false);
    setHintIndex(0);
    setContinuing(true);
    thumbRef.current = null;
    startedAt.current = Date.now();
    setElapsed(0);
    try {
      const result = await extendDanceVideo({
        data: {
          videoUrl: sourceUrl,
          danceId,
          people: duo ? 2 : 1,
          extra: extra.trim() || undefined,
        },
      });
      if (!result.ok) {
        setVideoUrl(sourceUrl);
        setPhase("done");
        setError(result.error);
        toast.error(result.error);
        return;
      }
      setRequestId(result.requestId);
      setPhase("generating");
    } catch {
      setVideoUrl(sourceUrl);
      setPhase("done");
      setError("No se pudo extender el baile. Inténtalo de nuevo.");
      toast.error("No se pudo extender el baile. Inténtalo de nuevo.");
    }
  }, [videoUrl, busy, danceId, duo, extra]);

  const toggleDance = () => {
    if (!photo || (duo && !partner)) {
      toast.error(duo ? "Sube las dos fotos." : "Elige una foto primero.");
      return;
    }
    if (busy) {
      setPhase("idle");
      setRequestId(null);
      setDancing(false);
      toast.message("Detenido.");
      return;
    }
    if (videoUrl && phase === "done") {
      const node = videoRef.current;
      if (node && !node.paused) {
        node.pause();
        setDancing(false);
        return;
      }
      void node?.play();
      setDancing(true);
      return;
    }
    void generate();
  };

  const fileName = clipFileName(dance.id, duration, aspect);
  const caption = clipCaption(dance.name);

  const onShareVideo = async () => {
    if (!videoUrl) return;
    const result = await shareVideo({
      url: videoUrl,
      fileName,
      title: `Baila Conmigo · ${dance.name}`,
      text: caption,
    });
    if (result === "shared") toast.success("Elige TikTok, CapCut o WhatsApp");
    if (result === "saved") toast.success("Video guardado en Descargas");
    if (result === "opened") toast.message("Abre el video y compártelo desde ahí");
  };

  const onSaveVideo = async () => {
    if (!videoUrl) return;
    const ok = await saveVideo(videoUrl, fileName);
    toast.success(ok ? "Guardado. Ábrelo en CapCut o TikTok." : "Se abrió el video para guardarlo.");
  };

  const onCopyCaption = async () => {
    try {
      await copyText(caption);
      toast.success("Texto copiado para pegar en TikTok o Reels");
    } catch {
      toast.error("No se pudo copiar el texto.");
    }
  };

  const onShareApp = async () => {
    const result = await shareApp();
    if (result === "shared") toast.success("Comparte el enlace de la app");
    if (result === "copied") toast.success("Enlace copiado");
  };

  const stageRatio =
    aspect === "9:16" ? "9 / 16" : aspect === "1:1" ? "1 / 1" : "16 / 9";
  const stageWidth =
    aspect === "9:16"
      ? "w-full max-w-[min(100%,calc(70vh*9/16))]"
      : aspect === "1:1"
        ? "w-full max-w-[min(100%,70vh)]"
        : "w-full";

  return (
    <div className="relative min-h-dvh bg-bg text-fg">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(240,230,214,0.08), transparent 60%)",
        }}
      />
      <div className="relative mx-auto grid max-w-6xl gap-8 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12 lg:pt-12">
        <Stage
          photo={photo}
          partner={duo ? partner : null}
          duo={duo}
          videoUrl={videoUrl}
          danceId={danceId}
          phase={phase}
          hint={continuing ? EXTEND_HINTS[hintIndex] : HINTS[hintIndex]}
          elapsed={elapsed}
          ratio={stageRatio}
          widthClass={stageWidth}
          reading={reading === "a"}
          dancing={dancing}
          videoRef={videoRef}
          onPick={() => openPicker(fileRef)}
          onPickPartner={() => openPicker(fileBRef)}
          onToggleDance={toggleDance}
        />

        <section className="flex min-w-0 flex-col gap-7">
          <header className="stagger-in space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">
                Estudio de baile
              </p>
              <button
                type="button"
                onClick={() => void onShareApp()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors duration-[var(--motion-quick)] hover:text-fg"
              >
                <Share2 className="size-3.5" />
                Compartir app
              </button>
            </div>
            <h1 className="font-display text-4xl font-medium leading-[1.05] tracking-[-0.03em] text-balance sm:text-5xl">
              Baila Conmigo
            </h1>
            <p className="max-w-md text-pretty text-base leading-relaxed text-muted">
              {duo
                ? "Dos fotos, un ritmo y ¡A BAILAR! El video las pone a bailar juntas, con la cara de cada una."
                : "Foto en el recuadro, elige el ritmo y pulsa ¡A BAILAR! Se genera el video de esa persona bailando de verdad. DETENER pausa."}
            </p>
          </header>

          <div>
            <Label>Quién baila</Label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  ["solo", "Una persona"],
                  ["duo", "Dos personas"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setCast(id);
                    saveCast(id);
                    resetTake();
                    setDancing(false);
                  }}
                  className={cn(
                    "flex h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] text-sm font-medium transition-[background-color,color] duration-[var(--motion-quick)] disabled:opacity-50",
                    cast === id
                      ? "bg-accent text-accent-fg"
                      : "bg-surface text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
                  )}
                >
                  {id === "duo" ? <Users className="size-4" /> : null}
                  {label}
                </button>
              ))}
            </div>
          </div>

          <PhotoPick
            label={duo ? "Persona 1" : "Foto"}
            photo={photo}
            reading={reading === "a"}
            dragOver={dragOver === "a"}
            hint={duo ? "La primera figura del baile." : "Galería o Archivos. Ritmo y segundos se eligen aparte."}
            onOpen={() => openPicker(fileRef)}
            onCamera={() => openPicker(cameraRef)}
            onDragOver={() => setDragOver("a")}
            onDragLeave={() => setDragOver(null)}
            onDrop={(files) => void onFiles("a", files)}
          />
          {duo ? (
            <PhotoPick
              label="Persona 2"
              photo={partner}
              reading={reading === "b"}
              dragOver={dragOver === "b"}
              hint="La pareja. También desde archivos o cámara."
              onOpen={() => openPicker(fileBRef)}
              onCamera={() => openPicker(cameraBRef)}
              onDragOver={() => setDragOver("b")}
              onDragLeave={() => setDragOver(null)}
              onDrop={(files) => void onFiles("b", files)}
            />
          ) : null}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="file-ghost"
            tabIndex={-1}
            onChange={(e) => handleInput("a", e.currentTarget)}
          />
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="file-ghost"
            tabIndex={-1}
            onChange={(e) => handleInput("a", e.currentTarget)}
          />
          <input
            ref={fileBRef}
            type="file"
            accept="image/*"
            className="file-ghost"
            tabIndex={-1}
            onChange={(e) => handleInput("b", e.currentTarget)}
          />
          <input
            ref={cameraBRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="file-ghost"
            tabIndex={-1}
            onChange={(e) => handleInput("b", e.currentTarget)}
          />

          <div>
            <Label>Ritmo</Label>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-2">
              {DANCES.map((item) => {
                const selected = item.id === danceId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      if (item.id === danceId) return;
                      setDanceId(item.id);
                      resetTake();
                      setDancing(false);
                    }}
                    className={cn(
                      "rounded-[var(--radius-lg)] px-3 py-3 text-left transition-[background-color,box-shadow,color] duration-[var(--motion-quick)] disabled:opacity-50",
                      selected
                        ? "bg-accent text-accent-fg"
                        : "bg-surface text-fg shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.16)]",
                    )}
                  >
                    <span className="block text-sm font-medium">{item.name}</span>
                    <span
                      className={cn(
                        "mt-0.5 block text-xs",
                        selected ? "text-accent-fg/70" : "text-subtle",
                      )}
                    >
                      {item.origin} · {item.beat}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            type="button"
            size="lg"
            variant={dancing ? "live" : "go"}
            className="w-full text-base font-semibold tracking-wide"
            disabled={!ready}
            onClick={toggleDance}
          >
            {busy || dancing ? (
              <>
                <Pause className="size-4" />
                DETENER
              </>
            ) : (
              <>
                <Play className="size-4 ml-0.5" />
                ¡A BAILAR!
              </>
            )}
          </Button>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label>Duración</Label>
              <div className="mt-2 flex gap-2">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setDuration(d);
                      if (phase === "done" || videoUrl) resetTake();
                    }}
                    className={cn(
                      "h-11 flex-1 rounded-[var(--radius-md)] text-sm font-medium tabular-nums transition-[background-color,color] duration-[var(--motion-quick)] disabled:opacity-50",
                      duration === d
                        ? "bg-accent text-accent-fg"
                        : "bg-surface text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
                    )}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Formato</Label>
              <div className="mt-2 flex gap-2">
                {ASPECTS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    title={a.hint}
                    disabled={busy}
                    onClick={() => {
                      setAspect(a.id);
                      if (phase === "done" || videoUrl) resetTake();
                    }}
                    className={cn(
                      "h-11 flex-1 rounded-[var(--radius-md)] px-1 text-[11px] font-medium leading-tight transition-[background-color,color] duration-[var(--motion-quick)] disabled:opacity-50 sm:text-xs",
                      aspect === a.id
                        ? "bg-accent text-accent-fg"
                        : "bg-surface text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
                    )}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {phase === "done" && videoUrl ? (
            <div className="space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
              <Label>Extender</Label>
              <p className="text-sm leading-relaxed text-muted">
                Sigue desde el final, con el mismo ritmo:{" "}
                <span className="text-fg">{dance.name}</span>. El video nuevo
                junta lo ya bailado y diez segundos más.
              </p>
              <Button
                type="button"
                size="lg"
                variant="primary"
                className="w-full"
                disabled={busy}
                onClick={() => void extendDance()}
              >
                <FastForward className="size-4" />
                Extender el baile
              </Button>
            </div>
          ) : (
            <div className="space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
              <Label>Extender</Label>
              <p className="text-sm leading-relaxed text-muted">
                Cuando el video esté listo, este módulo lo continúa desde el
                final, con el mismo ritmo, en un solo video.
              </p>
              <Button type="button" size="lg" variant="secondary" className="w-full" disabled>
                <FastForward className="size-4" />
                Extender el baile
              </Button>
            </div>
          )}

          <div>
            <Label>Dirección extra</Label>
            <input
              value={extra}
              onChange={(e) => setExtra(e.target.value.slice(0, 240))}
              placeholder="Ej: sonrisa, cámara lenta, luces de fiesta"
              className="mt-2 h-11 w-full rounded-[var(--radius-md)] bg-surface px-3 text-sm text-fg shadow-[0_0_0_1px_rgba(255,255,255,0.08)] outline-none placeholder:text-subtle focus-visible:shadow-[0_0_0_1px_rgba(240,230,214,0.45)]"
            />
          </div>

          {error ? (
            <div className="space-y-2 rounded-[var(--radius-md)] bg-live/15 px-3 py-3 text-sm text-fg">
              <p>{error}</p>
              {error.toLowerCase().includes("créditos") ? (
                <a
                  href="https://grok.com/?_s=usage"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex text-accent underline-offset-4 hover:underline"
                >
                  Abrir Uso / créditos en Grok
                </a>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            {phase === "done" && videoUrl ? (
              <Button
                size="lg"
                variant="secondary"
                className="flex-1"
                onClick={() => void generate()}
              >
                <RotateCcw className="size-4" />
                Generar otra vez
              </Button>
            ) : null}
            {videoUrl ? (
              <Button size="lg" variant="ghost" onClick={resetTake}>
                Nueva toma
              </Button>
            ) : null}
          </div>

          {videoUrl ? (
            <div className="space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                Publicar
              </p>
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  size="lg"
                  variant="secondary"
                  className="w-full"
                  onClick={() => void onShareVideo()}
                >
                  <Share2 className="size-4" />
                  Compartir a TikTok, CapCut…
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => void onSaveVideo()}
                  >
                    <Download className="size-4" />
                    Guardar MP4
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => void onCopyCaption()}
                  >
                    <Copy className="size-4" />
                    Copiar texto
                  </Button>
                </div>
              </div>
              <ul className="space-y-1.5 text-sm leading-relaxed text-muted">
                <li>
                  <span className="text-fg">TikTok / Reels.</span> Compartir y
                  elige la app. Usa formato Vertical.
                </li>
                <li>
                  <span className="text-fg">CapCut.</span> Guardar el MP4 y
                  ábrelo como proyecto nuevo.
                </li>
                <li>
                  <span className="text-fg">WhatsApp.</span> Compartir al chat
                  o a un estado.
                </li>
              </ul>
            </div>
          ) : null}

          {aiOn === false ? (
            <p className="text-sm text-subtle">
              El estudio de video está en pausa. Aun así puedes ver cómo se mueve
              tu foto con cada ritmo.
            </p>
          ) : (
            <p className="text-sm text-subtle">
              Foto, ritmo y ¡A BAILAR! En pareja sube las dos fotos: el video
              las hace bailar juntas, con la cara de cada una.
            </p>
          )}

          {clips.length > 0 ? (
            <div>
              <Label>Tomas guardadas</Label>
              <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
                {clips.map((clip) => (
                  <li key={clip.id} className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setVideoUrl(clip.videoUrl);
                        setDanceId(clip.danceId);
                        setDuration(clip.duration);
                        setAspect(clip.aspectRatio);
                        setPhase("done");
                        if (clip.thumb) setPhoto(clip.thumb);
                      }}
                      className="block size-16 overflow-hidden rounded-[var(--radius-md)] bg-elevated"
                      title={danceById(clip.danceId).name}
                    >
                      {clip.thumb ? (
                        <img
                          src={clip.thumb}
                          alt=""
                          className="size-full object-cover outline outline-1 -outline-offset-1 outline-white/10"
                        />
                      ) : (
                        <Music2 className="m-auto size-4 text-muted" />
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label="Quitar toma"
                      onClick={() => setClips(removeClip(clip.id))}
                      className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-elevated text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.12)]"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <p className="text-sm text-subtle">
            Para dejar la app en el teléfono: menú de Chrome → Añadir a la
            pantalla de inicio. El enlace de Compartir app sirve para mandársela
            a alguien.
          </p>
        </section>
      </div>
    </div>
  );
}

function Label({ children }: { children: string }) {
  return (
    <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
      {children}
    </p>
  );
}

function PhotoPick({
  label,
  photo,
  reading,
  dragOver,
  hint,
  onOpen,
  onCamera,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  label: string;
  photo: string | null;
  reading: boolean;
  dragOver: boolean;
  hint: string;
  onOpen: () => void;
  onCamera: () => void;
  onDragOver: () => void;
  onDragLeave: () => void;
  onDrop: (files: FileList) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <button
        type="button"
        onClick={onOpen}
        onDragOver={(e) => {
          e.preventDefault();
          onDragOver();
        }}
        onDragLeave={onDragLeave}
        onDrop={(e) => {
          e.preventDefault();
          onDragLeave();
          onDrop(e.dataTransfer.files);
        }}
        className={cn(
          "mt-2 flex w-full items-center gap-4 rounded-[var(--radius-xl)] bg-surface p-3 text-left shadow-[0_0_0_1px_rgba(255,255,255,0.08)] transition-[box-shadow,background-color] duration-[var(--motion-quick)]",
          dragOver && "shadow-[0_0_0_1px_rgba(240,230,214,0.45)]",
        )}
      >
        <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] bg-elevated">
          {reading ? (
            <LoaderCircle className="size-5 animate-spin text-muted" />
          ) : photo ? (
            <img
              src={photo}
              alt=""
              className="size-full object-cover outline outline-1 -outline-offset-1 outline-white/10"
            />
          ) : (
            <FolderOpen className="size-5 text-muted" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">
            {reading ? "Leyendo archivo…" : photo ? "Cambiar foto" : "Elegir foto de archivos"}
          </span>
          <span className="mt-0.5 block text-sm text-subtle">{hint}</span>
        </span>
      </button>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button type="button" variant="secondary" disabled={reading} onClick={onOpen}>
          <FolderOpen className="size-4" />
          Desde archivos
        </Button>
        <Button type="button" variant="secondary" disabled={reading} onClick={onCamera}>
          <Camera className="size-4" />
          Cámara
        </Button>
      </div>
    </div>
  );
}

function Stage({
  photo,
  partner,
  duo,
  videoUrl,
  danceId,
  phase,
  hint,
  elapsed,
  ratio,
  widthClass,
  reading,
  dancing,
  videoRef,
  onPick,
  onPickPartner,
  onToggleDance,
}: {
  photo: string | null;
  partner: string | null;
  duo: boolean;
  videoUrl: string | null;
  danceId: string;
  phase: Phase;
  hint: string;
  elapsed: number;
  ratio: string;
  widthClass: string;
  reading: boolean;
  dancing: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  onPick: () => void;
  onPickPartner: () => void;
  onToggleDance: () => void;
}) {
  const busy = phase === "starting" || phase === "generating";
  const hasPeople = Boolean(photo) || (duo && Boolean(partner));

  return (
    <div className="flex justify-center lg:sticky lg:top-8 lg:min-h-[70vh] lg:items-center lg:self-start">
      <div
        className={cn(
          "relative mx-auto overflow-hidden rounded-[var(--radius-2xl)] bg-elevated shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
          widthClass,
        )}
        style={{ aspectRatio: ratio }}
      >
        <img
          src="/studio-floor.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/80 via-bg/20 to-bg/40" />

        {videoUrl && (phase === "done" || phase === "idle") ? (
          <video
            ref={videoRef}
            key={videoUrl}
            src={videoUrl}
            className="absolute inset-0 size-full object-cover"
            controls={false}
            autoPlay={dancing}
            loop
            playsInline
          />
        ) : hasPeople ? (
          <div className="absolute inset-0 flex items-center justify-center gap-3 p-6 pb-24 sm:gap-4 sm:p-8 sm:pb-24">
            <StagePortrait src={photo} alt="Persona 1" onPick={onPick} wide={!duo} />
            {duo ? (
              <StagePortrait src={partner} alt="Persona 2" onPick={onPickPartner} />
            ) : null}
          </div>
        ) : (
          <button
            type="button"
            onClick={onPick}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-fg/10">
              {reading ? (
                <LoaderCircle className="size-5 animate-spin text-accent" />
              ) : (
                <ImagePlus className="size-5 text-accent" />
              )}
            </span>
            <span className="font-display text-2xl text-fg">
              {reading ? "Leyendo archivo…" : duo ? "Elige dos fotos" : "Elige una foto"}
            </span>
            <span className="max-w-[16rem] text-sm text-muted">
              {duo
                ? "Una foto por persona. Esas dos figuras van a bailar juntas."
                : "Desde archivos o cámara. Esa figura es quien va a bailar."}
            </span>
          </button>
        )}

        {busy ? (
          <p className="absolute inset-x-0 bottom-[4.75rem] px-4 text-center text-sm text-accent">
            {hint}
            <span className="shimmer">…</span>
            <span className="ml-2 tabular-nums text-xs text-muted">{elapsed}s</span>
          </p>
        ) : null}

        {hasPeople || videoUrl ? (
          <div className="absolute inset-x-0 bottom-0 p-3">
            {busy ? (
              <Button
                type="button"
                size="lg"
                variant="live"
                className="w-full font-semibold tracking-wide"
                onClick={onToggleDance}
              >
                <Pause className="size-4" />
                DETENER
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                variant={dancing ? "live" : "go"}
                className="w-full font-semibold tracking-wide"
                onClick={onToggleDance}
              >
                {dancing ? (
                  <>
                    <Pause className="size-4" />
                    DETENER
                  </>
                ) : (
                  <>
                    <Play className="size-4 ml-0.5" />
                    ¡A BAILAR!
                  </>
                )}
              </Button>
            )}
          </div>
        ) : null}

        {phase === "done" && videoUrl ? (
          <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-bg/70 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-accent">
            Listo · {danceById(danceId).name}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function StagePortrait({
  src,
  alt,
  onPick,
  wide = false,
}: {
  src: string | null;
  alt: string;
  onPick: () => void;
  wide?: boolean;
}) {
  if (!src) {
    return (
      <button
        type="button"
        onClick={onPick}
        className="flex h-[62%] w-[34%] flex-col items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-bg/40 text-center shadow-[0_0_0_1px_rgba(255,255,255,0.12)]"
      >
        <ImagePlus className="size-5 text-accent" />
        <span className="px-2 text-xs text-muted">Sube la otra foto</span>
      </button>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={cn(
        "max-h-[78%] rounded-[var(--radius-xl)] object-cover shadow-[0_24px_60px_rgba(0,0,0,0.55)] outline outline-1 -outline-offset-1 outline-white/15",
        wide ? "max-w-[70%]" : "w-[38%]",
      )}
    />
  );
}

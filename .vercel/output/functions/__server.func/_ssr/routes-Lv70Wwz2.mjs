import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { n as DANCES, r as DURATIONS, s as danceById, t as ASPECTS } from "./dances-BubiLZoR.mjs";
import { a as string, i as object, n as literal, o as union, t as _enum } from "../_libs/zod.mjs";
import { a as RotateCcw, c as Music2, d as FolderOpen, f as FastForward, h as Camera, i as Share2, l as LoaderCircle, m as Copy, o as Play, p as Download, r as Trash2, s as Pause, t as Users, u as ImagePlus } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as Slot } from "../_libs/radix-ui__react-slot.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-Lv70Wwz2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[opacity,transform,background-color,color,box-shadow] duration-[var(--motion-quick)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-40 active:not-disabled:scale-[0.96]", {
	variants: {
		variant: {
			primary: "bg-accent text-accent-fg shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:opacity-90",
			secondary: "bg-elevated text-fg shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.16)]",
			ghost: "bg-transparent text-muted hover:text-fg hover:bg-elevated",
			live: "bg-live text-fg hover:opacity-90",
			go: "bg-go text-go-fg shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:opacity-90"
		},
		size: {
			sm: "h-9 rounded-[var(--radius-sm)] px-3 text-sm",
			md: "h-11 rounded-[var(--radius-md)] px-4 text-sm",
			lg: "h-12 rounded-[var(--radius-md)] px-5 text-base",
			icon: "size-11 rounded-[var(--radius-md)]"
		}
	},
	defaultVariants: {
		variant: "primary",
		size: "md"
	}
});
function Button({ className, variant, size, asChild, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		...props
	});
}
var KEY = "baila-conmigo-clips";
var PHOTO_KEY = "baila-conmigo-photo";
var PARTNER_KEY = "baila-conmigo-partner";
var CAST_KEY = "baila-conmigo-cast";
var MAX = 12;
function loadClips() {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((c) => c && typeof c.videoUrl === "string").map((c) => ({
			...c,
			duration: c.duration === 26 ? 26 : 15
		}));
	} catch {
		return [];
	}
}
function saveClip(clip) {
	const next = [clip, ...loadClips().filter((c) => c.id !== clip.id)].slice(0, MAX);
	localStorage.setItem(KEY, JSON.stringify(next));
	return next;
}
function removeClip(id) {
	const next = loadClips().filter((c) => c.id !== id);
	localStorage.setItem(KEY, JSON.stringify(next));
	return next;
}
function loadPhoto() {
	return readPhoto(PHOTO_KEY);
}
function savePhoto(dataUrl) {
	writePhoto(PHOTO_KEY, dataUrl);
}
function loadPartner() {
	return readPhoto(PARTNER_KEY);
}
function savePartner(dataUrl) {
	writePhoto(PARTNER_KEY, dataUrl);
}
function loadCast() {
	if (typeof window === "undefined") return "solo";
	try {
		return localStorage.getItem(CAST_KEY) === "duo" ? "duo" : "solo";
	} catch {
		return "solo";
	}
}
function saveCast(cast) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(CAST_KEY, cast);
	} catch {}
}
function readPhoto(key) {
	if (typeof window === "undefined") return null;
	try {
		const v = localStorage.getItem(key);
		return v && v.startsWith("data:image/") ? v : null;
	} catch {
		return null;
	}
}
function writePhoto(key, dataUrl) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(key, dataUrl);
	} catch {
		try {
			const slim = loadClips().slice(0, 4).map((c) => ({
				...c,
				thumb: ""
			}));
			localStorage.setItem(KEY, JSON.stringify(slim));
			localStorage.setItem(key, dataUrl);
		} catch {}
	}
}
var MAX_EDGE = 1024;
var JPEG_QUALITY = .84;
var MAX_INPUT_BYTES = 12582912;
var IMAGE_NAME = /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i;
async function compressImage(file) {
	if (file.size > MAX_INPUT_BYTES) throw new Error("La foto pesa demasiado. Usa una de menos de 12 MB.");
	if (!looksLikeImage(file)) throw new Error("Elige una imagen (JPG, PNG o WEBP).");
	try {
		return rasterize(await createImageBitmap(file));
	} catch (err) {
		if (err instanceof Error && err.message.startsWith("La foto")) throw err;
		const url = await readAsDataUrl(file);
		if (url.startsWith("data:image/")) return maybeDownscale(url);
		const fromBlob = await rasterizeViaImg(file);
		if (fromBlob) return fromBlob;
		throw new Error("No se pudo leer la foto. Prueba JPG o PNG.");
	}
}
function looksLikeImage(file) {
	if (file.type.startsWith("image/")) return true;
	if (file.type === "" || file.type === "application/octet-stream") return IMAGE_NAME.test(file.name) || !file.name.includes(".");
	return false;
}
function rasterize(bitmap) {
	const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
	const width = Math.max(1, Math.round(bitmap.width * scale));
	const height = Math.max(1, Math.round(bitmap.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("No se pudo preparar la foto.");
	ctx.drawImage(bitmap, 0, 0, width, height);
	bitmap.close();
	return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}
async function maybeDownscale(dataUrl) {
	try {
		const blob = await (await fetch(dataUrl)).blob();
		return rasterize(await createImageBitmap(blob));
	} catch {
		return dataUrl;
	}
}
function rasterizeViaImg(file) {
	return new Promise((resolve) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
			const canvas = document.createElement("canvas");
			canvas.width = Math.max(1, Math.round(img.width * scale));
			canvas.height = Math.max(1, Math.round(img.height * scale));
			const ctx = canvas.getContext("2d");
			URL.revokeObjectURL(url);
			if (!ctx) {
				resolve(null);
				return;
			}
			ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
			resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			resolve(null);
		};
		img.src = url;
	});
}
function readAsDataUrl(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = () => reject(/* @__PURE__ */ new Error("No se pudo leer la foto."));
		reader.onload = () => resolve(String(reader.result ?? ""));
		reader.readAsDataURL(file);
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var StartSchema = object({
	imageDataUrl: string().min(32).max(28e5),
	partnerDataUrl: string().min(32).max(28e5).optional(),
	danceId: string(),
	duration: union([literal(10), literal(15)]),
	aspectRatio: _enum([
		"9:16",
		"1:1",
		"16:9"
	]),
	extra: string().max(240).optional()
});
var PollSchema = object({ requestId: string().min(8).max(128) });
var getAiStatus = createServerFn({ method: "POST" }).handler(createSsrRpc("7971a6082667431fbf2a32a39aa2edf41e7cc14b235bf9d50384ed3284a0ae5c"));
var startDanceVideo = createServerFn({ method: "POST" }).validator((input) => StartSchema.parse(input)).handler(createSsrRpc("5bcfd3724870a8f66f04e9a7d439bff6d9085cf7d8d0bb54585689f8fb7e1050"));
var ExtendSchema = object({
	videoUrl: string().min(12).max(16e3),
	danceId: string(),
	people: union([literal(1), literal(2)]).optional(),
	extra: string().max(240).optional()
});
var extendDanceVideo = createServerFn({ method: "POST" }).validator((input) => ExtendSchema.parse(input)).handler(createSsrRpc("b575fce9d53dbae0b6f0db58b9a9c97f796e2d17bdfe230714ad733a87bbb7a6"));
var pollDanceVideo = createServerFn({ method: "POST" }).validator((input) => PollSchema.parse(input)).handler(createSsrRpc("7423ab618f657bad0fda1fc258c92466955786beb465b5a1e16885e3cbaa84a2"));
function clipFileName(danceId, duration, aspect) {
	return `baila-conmigo-${danceId}-${duration}s-${aspect.replace(":", "x")}.mp4`;
}
function clipCaption(danceName) {
	return `Bailando ${danceName} #BailaConmigo #${danceName.replace(/\s+/g, "")} #danza`;
}
async function shareVideo(opts) {
	const file = await fileFromUrl(opts.url, opts.fileName);
	if (file && canShareFiles(file)) try {
		await navigator.share({
			files: [file],
			title: opts.title,
			text: opts.text
		});
		return "shared";
	} catch (err) {
		if (isAbort(err)) return "aborted";
	}
	if (typeof navigator.share === "function") try {
		await navigator.share({
			title: opts.title,
			text: opts.text,
			url: opts.url
		});
		return "shared";
	} catch (err) {
		if (isAbort(err)) return "aborted";
	}
	if (file) {
		triggerDownload(file);
		return "saved";
	}
	window.open(opts.url, "_blank", "noopener,noreferrer");
	return "opened";
}
async function saveVideo(url, fileName) {
	const file = await fileFromUrl(url, fileName);
	if (!file) {
		window.open(url, "_blank", "noopener,noreferrer");
		return false;
	}
	triggerDownload(file);
	return true;
}
async function shareApp() {
	const url = window.location.href;
	const title = "Baila Conmigo";
	const text = "App para crear videos de baile con tu foto. Elige el ritmo y arma el clip.";
	if (typeof navigator.share === "function") try {
		await navigator.share({
			title,
			text,
			url
		});
		return "shared";
	} catch (err) {
		if (isAbort(err)) return "aborted";
	}
	await navigator.clipboard.writeText(`${text} ${url}`);
	return "copied";
}
async function copyText(value) {
	await navigator.clipboard.writeText(value);
}
async function fileFromUrl(url, fileName) {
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
function canShareFiles(file) {
	try {
		return typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
	} catch {
		return false;
	}
}
function triggerDownload(file) {
	const href = URL.createObjectURL(file);
	const a = document.createElement("a");
	a.href = href;
	a.download = file.name;
	a.rel = "noopener";
	a.click();
	window.setTimeout(() => URL.revokeObjectURL(href), 4e3);
}
function isAbort(err) {
	return err instanceof Error && err.name === "AbortError";
}
var HINTS = [
	"Animando a tu figura",
	"Marcando los pasos",
	"Moviendo cadera y brazos",
	"Afinando el ritmo",
	"Cerrando la toma"
];
var EXTEND_HINTS = [
	"Siguiendo el mismo ritmo",
	"Sin cortar el paso",
	"Alargando el baile",
	"Moviendo el cuerpo otra vez",
	"Cerrando la continuación"
];
function Studio() {
	const [cast, setCast] = (0, import_react.useState)("solo");
	const [photo, setPhoto] = (0, import_react.useState)(null);
	const [partner, setPartner] = (0, import_react.useState)(null);
	const [danceId, setDanceId] = (0, import_react.useState)(DANCES[0].id);
	const [duration, setDuration] = (0, import_react.useState)(15);
	const [aspect, setAspect] = (0, import_react.useState)("9:16");
	const [extra, setExtra] = (0, import_react.useState)("");
	const [phase, setPhase] = (0, import_react.useState)("idle");
	const [error, setError] = (0, import_react.useState)(null);
	const [videoUrl, setVideoUrl] = (0, import_react.useState)(null);
	const [requestId, setRequestId] = (0, import_react.useState)(null);
	const [hintIndex, setHintIndex] = (0, import_react.useState)(0);
	const [elapsed, setElapsed] = (0, import_react.useState)(0);
	const [aiOn, setAiOn] = (0, import_react.useState)(null);
	const [clips, setClips] = (0, import_react.useState)([]);
	const [dragOver, setDragOver] = (0, import_react.useState)(null);
	const [reading, setReading] = (0, import_react.useState)(null);
	const [dancing, setDancing] = (0, import_react.useState)(false);
	const [continuing, setContinuing] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	const fileBRef = (0, import_react.useRef)(null);
	const cameraRef = (0, import_react.useRef)(null);
	const cameraBRef = (0, import_react.useRef)(null);
	const videoRef = (0, import_react.useRef)(null);
	const startedAt = (0, import_react.useRef)(0);
	const thumbRef = (0, import_react.useRef)(null);
	const dance = (0, import_react.useMemo)(() => danceById(danceId), [danceId]);
	const busy = phase === "starting" || phase === "generating";
	const duo = cast === "duo";
	const ready = Boolean(photo) && (!duo || Boolean(partner));
	const clipMeta = (0, import_react.useRef)({
		danceId,
		duration,
		aspect,
		photo
	});
	clipMeta.current = {
		danceId,
		duration,
		aspect,
		photo
	};
	(0, import_react.useEffect)(() => {
		setClips(loadClips());
		const stored = loadPhoto();
		if (stored) setPhoto(stored);
		const storedPartner = loadPartner();
		if (storedPartner) setPartner(storedPartner);
		setCast(loadCast());
		getAiStatus().then((s) => setAiOn(s.available));
	}, []);
	(0, import_react.useEffect)(() => {
		if (!busy) return;
		const hints = window.setInterval(() => setHintIndex((i) => (i + 1) % HINTS.length), 4200);
		const tick = window.setInterval(() => setElapsed(Math.floor((Date.now() - startedAt.current) / 1e3)), 500);
		return () => {
			window.clearInterval(hints);
			window.clearInterval(tick);
		};
	}, [busy]);
	(0, import_react.useEffect)(() => {
		if (phase !== "generating" || !requestId) return;
		let cancelled = false;
		let timer;
		const poll = async () => {
			try {
				const result = await pollDanceVideo({ data: { requestId } });
				if (cancelled) return;
				if (result.status === "done") {
					const meta = clipMeta.current;
					setVideoUrl(result.url);
					setPhase("done");
					setClips(saveClip({
						id: requestId,
						danceId: meta.danceId,
						duration: meta.duration,
						aspectRatio: meta.aspect,
						videoUrl: result.url,
						thumb: thumbRef.current || meta.photo || "",
						createdAt: Date.now()
					}));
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
				if (Date.now() - startedAt.current > 48e4) {
					setError("Está tardando más de lo habitual. Inténtalo de nuevo.");
					setPhase("error");
					return;
				}
				timer = window.setTimeout(() => void poll(), 4e3);
			} catch {
				if (cancelled) return;
				timer = window.setTimeout(() => void poll(), 5e3);
			}
		};
		timer = window.setTimeout(() => void poll(), 3500);
		return () => {
			cancelled = true;
			if (timer) window.clearTimeout(timer);
		};
	}, [phase, requestId]);
	const onFiles = (0, import_react.useCallback)(async (slot, files) => {
		const file = files?.[0];
		if (!file) return;
		setReading(slot);
		try {
			const dataUrl = await Promise.race([compressImage(file), new Promise((_, reject) => window.setTimeout(() => reject(/* @__PURE__ */ new Error("La foto tardó demasiado. Prueba una más liviana.")), 15e3))]);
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
	const openPicker = (ref) => {
		const el = ref.current;
		if (!el || reading) return;
		el.value = "";
		el.click();
	};
	const handleInput = (slot, el) => {
		const copy = el.files?.length ? Array.from(el.files) : [];
		el.value = "";
		if (copy.length) onFiles(slot, copy);
	};
	const generate = (0, import_react.useCallback)(async () => {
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
			const result = await startDanceVideo({ data: {
				imageDataUrl: photo,
				partnerDataUrl: duo && partner ? partner : void 0,
				danceId,
				duration: 15,
				aspectRatio: aspect,
				extra: extra.trim() || void 0
			} });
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
	}, [
		photo,
		partner,
		duo,
		danceId,
		aspect,
		extra
	]);
	const resetTake = () => {
		setVideoUrl(null);
		setPhase("idle");
		setError(null);
		setRequestId(null);
		setContinuing(false);
	};
	const extendDance = (0, import_react.useCallback)(async () => {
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
			const result = await extendDanceVideo({ data: {
				videoUrl: sourceUrl,
				danceId,
				people: duo ? 2 : 1,
				extra: extra.trim() || void 0
			} });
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
	}, [
		videoUrl,
		busy,
		danceId,
		duo,
		extra
	]);
	const toggleDance = () => {
		if (!photo || duo && !partner) {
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
			node?.play();
			setDancing(true);
			return;
		}
		generate();
	};
	const fileName = clipFileName(dance.id, duration, aspect);
	const caption = clipCaption(dance.name);
	const onShareVideo = async () => {
		if (!videoUrl) return;
		const result = await shareVideo({
			url: videoUrl,
			fileName,
			title: `Baila Conmigo · ${dance.name}`,
			text: caption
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
	const stageRatio = aspect === "9:16" ? "9 / 16" : aspect === "1:1" ? "1 / 1" : "16 / 9";
	const stageWidth = aspect === "9:16" ? "w-full max-w-[min(100%,calc(70vh*9/16))]" : aspect === "1:1" ? "w-full max-w-[min(100%,70vh)]" : "w-full";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-dvh bg-bg text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-none absolute inset-0 opacity-40",
			style: { backgroundImage: "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(240,230,214,0.08), transparent 60%)" }
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative mx-auto grid max-w-6xl gap-8 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12 lg:pt-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stage, {
				photo,
				partner: duo ? partner : null,
				duo,
				videoUrl,
				danceId,
				phase,
				hint: continuing ? EXTEND_HINTS[hintIndex] : HINTS[hintIndex],
				elapsed,
				ratio: stageRatio,
				widthClass: stageWidth,
				reading: reading === "a",
				dancing,
				videoRef,
				onPick: () => openPicker(fileRef),
				onPickPartner: () => openPicker(fileBRef),
				onToggleDance: toggleDance
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex min-w-0 flex-col gap-7",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "stagger-in space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium uppercase tracking-[0.22em] text-muted",
									children: "Estudio de baile"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void onShareApp(),
									className: "inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors duration-[var(--motion-quick)] hover:text-fg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-3.5" }), "Compartir app"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-4xl font-medium leading-[1.05] tracking-[-0.03em] text-balance sm:text-5xl",
								children: "Baila Conmigo"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-md text-pretty text-base leading-relaxed text-muted",
								children: duo ? "Dos fotos, un ritmo y ¡A BAILAR! El video las pone a bailar juntas, con la cara de cada una." : "Foto en el recuadro, elige el ritmo y pulsa ¡A BAILAR! Se genera el video de esa persona bailando de verdad. DETENER pausa."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Quién baila" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 grid grid-cols-2 gap-2",
						children: [["solo", "Una persona"], ["duo", "Dos personas"]].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: busy,
							onClick: () => {
								setCast(id);
								saveCast(id);
								resetTake();
								setDancing(false);
							},
							className: cn("flex h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] text-sm font-medium transition-[background-color,color] duration-[var(--motion-quick)] disabled:opacity-50", cast === id ? "bg-accent text-accent-fg" : "bg-surface text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"),
							children: [id === "duo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-4" }) : null, label]
						}, id))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoPick, {
						label: duo ? "Persona 1" : "Foto",
						photo,
						reading: reading === "a",
						dragOver: dragOver === "a",
						hint: duo ? "La primera figura del baile." : "Galería o Archivos. Ritmo y segundos se eligen aparte.",
						onOpen: () => openPicker(fileRef),
						onCamera: () => openPicker(cameraRef),
						onDragOver: () => setDragOver("a"),
						onDragLeave: () => setDragOver(null),
						onDrop: (files) => void onFiles("a", files)
					}),
					duo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoPick, {
						label: "Persona 2",
						photo: partner,
						reading: reading === "b",
						dragOver: dragOver === "b",
						hint: "La pareja. También desde archivos o cámara.",
						onOpen: () => openPicker(fileBRef),
						onCamera: () => openPicker(cameraBRef),
						onDragOver: () => setDragOver("b"),
						onDragLeave: () => setDragOver(null),
						onDrop: (files) => void onFiles("b", files)
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileRef,
						type: "file",
						accept: "image/*",
						className: "file-ghost",
						tabIndex: -1,
						onChange: (e) => handleInput("a", e.currentTarget)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: cameraRef,
						type: "file",
						accept: "image/*",
						capture: "environment",
						className: "file-ghost",
						tabIndex: -1,
						onChange: (e) => handleInput("a", e.currentTarget)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileBRef,
						type: "file",
						accept: "image/*",
						className: "file-ghost",
						tabIndex: -1,
						onChange: (e) => handleInput("b", e.currentTarget)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: cameraBRef,
						type: "file",
						accept: "image/*",
						capture: "environment",
						className: "file-ghost",
						tabIndex: -1,
						onChange: (e) => handleInput("b", e.currentTarget)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Ritmo" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 grid grid-cols-2 gap-2 sm:grid-cols-2",
						children: DANCES.map((item) => {
							const selected = item.id === danceId;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busy,
								onClick: () => {
									if (item.id === danceId) return;
									setDanceId(item.id);
									resetTake();
									setDancing(false);
								},
								className: cn("rounded-[var(--radius-lg)] px-3 py-3 text-left transition-[background-color,box-shadow,color] duration-[var(--motion-quick)] disabled:opacity-50", selected ? "bg-accent text-accent-fg" : "bg-surface text-fg shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.16)]"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-medium",
									children: item.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: cn("mt-0.5 block text-xs", selected ? "text-accent-fg/70" : "text-subtle"),
									children: [
										item.origin,
										" · ",
										item.beat
									]
								})]
							}, item.id);
						})
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						size: "lg",
						variant: dancing ? "live" : "go",
						className: "w-full text-base font-semibold tracking-wide",
						disabled: !ready,
						onClick: toggleDance,
						children: busy || dancing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-4" }), "DETENER"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 ml-0.5" }), "¡A BAILAR!"] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-5 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Duración" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex gap-2",
							children: DURATIONS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busy,
								onClick: () => {
									setDuration(d);
									if (phase === "done" || videoUrl) resetTake();
								},
								className: cn("h-11 flex-1 rounded-[var(--radius-md)] text-sm font-medium tabular-nums transition-[background-color,color] duration-[var(--motion-quick)] disabled:opacity-50", duration === d ? "bg-accent text-accent-fg" : "bg-surface text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"),
								children: [d, "s"]
							}, d))
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Formato" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex gap-2",
							children: ASPECTS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								title: a.hint,
								disabled: busy,
								onClick: () => {
									setAspect(a.id);
									if (phase === "done" || videoUrl) resetTake();
								},
								className: cn("h-11 flex-1 rounded-[var(--radius-md)] px-1 text-[11px] font-medium leading-tight transition-[background-color,color] duration-[var(--motion-quick)] disabled:opacity-50 sm:text-xs", aspect === a.id ? "bg-accent text-accent-fg" : "bg-surface text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"),
								children: a.label
							}, a.id))
						})] })]
					}),
					phase === "done" && videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Extender" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm leading-relaxed text-muted",
								children: [
									"Sigue desde el final, con el mismo ritmo:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-fg",
										children: dance.name
									}),
									". El video nuevo junta lo ya bailado y diez segundos más."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "lg",
								variant: "primary",
								className: "w-full",
								disabled: busy,
								onClick: () => void extendDance(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FastForward, { className: "size-4" }), "Extender el baile"]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Extender" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm leading-relaxed text-muted",
								children: "Cuando el video esté listo, este módulo lo continúa desde el final, con el mismo ritmo, en un solo video."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "lg",
								variant: "secondary",
								className: "w-full",
								disabled: true,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FastForward, { className: "size-4" }), "Extender el baile"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Dirección extra" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: extra,
						onChange: (e) => setExtra(e.target.value.slice(0, 240)),
						placeholder: "Ej: sonrisa, cámara lenta, luces de fiesta",
						className: "mt-2 h-11 w-full rounded-[var(--radius-md)] bg-surface px-3 text-sm text-fg shadow-[0_0_0_1px_rgba(255,255,255,0.08)] outline-none placeholder:text-subtle focus-visible:shadow-[0_0_0_1px_rgba(240,230,214,0.45)]"
					})] }),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 rounded-[var(--radius-md)] bg-live/15 px-3 py-3 text-sm text-fg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: error }), error.toLowerCase().includes("créditos") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "https://grok.com/?_s=usage",
							target: "_blank",
							rel: "noreferrer",
							className: "inline-flex text-accent underline-offset-4 hover:underline",
							children: "Abrir Uso / créditos en Grok"
						}) : null]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2 sm:flex-row",
						children: [phase === "done" && videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "lg",
							variant: "secondary",
							className: "flex-1",
							onClick: () => void generate(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" }), "Generar otra vez"]
						}) : null, videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "lg",
							variant: "ghost",
							onClick: resetTake,
							children: "Nueva toma"
						}) : null]
					}),
					videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 rounded-[var(--radius-xl)] bg-surface p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium uppercase tracking-[0.16em] text-muted",
								children: "Publicar"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									size: "lg",
									variant: "secondary",
									className: "w-full",
									onClick: () => void onShareVideo(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-4" }), "Compartir a TikTok, CapCut…"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: "secondary",
										onClick: () => void onSaveVideo(),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), "Guardar MP4"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: "secondary",
										onClick: () => void onCopyCaption(),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" }), "Copiar texto"]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "space-y-1.5 text-sm leading-relaxed text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-fg",
										children: "TikTok / Reels."
									}), " Compartir y elige la app. Usa formato Vertical."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-fg",
										children: "CapCut."
									}), " Guardar el MP4 y ábrelo como proyecto nuevo."] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-fg",
										children: "WhatsApp."
									}), " Compartir al chat o a un estado."] })
								]
							})
						]
					}) : null,
					aiOn === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-subtle",
						children: "El estudio de video está en pausa. Aun así puedes ver cómo se mueve tu foto con cada ritmo."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-subtle",
						children: "Foto, ritmo y ¡A BAILAR! En pareja sube las dos fotos: el video las hace bailar juntas, con la cara de cada una."
					}),
					clips.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Tomas guardadas" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 flex gap-2 overflow-x-auto pb-1",
						children: clips.map((clip) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "relative shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setVideoUrl(clip.videoUrl);
									setDanceId(clip.danceId);
									setDuration(clip.duration);
									setAspect(clip.aspectRatio);
									setPhase("done");
									if (clip.thumb) setPhoto(clip.thumb);
								},
								className: "block size-16 overflow-hidden rounded-[var(--radius-md)] bg-elevated",
								title: danceById(clip.danceId).name,
								children: clip.thumb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: clip.thumb,
									alt: "",
									className: "size-full object-cover outline outline-1 -outline-offset-1 outline-white/10"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Music2, { className: "m-auto size-4 text-muted" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": "Quitar toma",
								onClick: () => setClips(removeClip(clip.id)),
								className: "absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-elevated text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.12)]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3" })
							})]
						}, clip.id))
					})] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-subtle",
						children: "Para dejar la app en el teléfono: menú de Chrome → Añadir a la pantalla de inicio. El enlace de Compartir app sirve para mandársela a alguien."
					})
				]
			})]
		})]
	});
}
function Label({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs font-medium uppercase tracking-[0.16em] text-muted",
		children
	});
}
function PhotoPick({ label, photo, reading, dragOver, hint, onOpen, onCamera, onDragOver, onDragLeave, onDrop }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: label }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: onOpen,
			onDragOver: (e) => {
				e.preventDefault();
				onDragOver();
			},
			onDragLeave,
			onDrop: (e) => {
				e.preventDefault();
				onDragLeave();
				onDrop(e.dataTransfer.files);
			},
			className: cn("mt-2 flex w-full items-center gap-4 rounded-[var(--radius-xl)] bg-surface p-3 text-left shadow-[0_0_0_1px_rgba(255,255,255,0.08)] transition-[box-shadow,background-color] duration-[var(--motion-quick)]", dragOver && "shadow-[0_0_0_1px_rgba(240,230,214,0.45)]"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] bg-elevated",
				children: reading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-5 animate-spin text-muted" }) : photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: photo,
					alt: "",
					className: "size-full object-cover outline outline-1 -outline-offset-1 outline-white/10"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "size-5 text-muted" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm font-medium",
					children: reading ? "Leyendo archivo…" : photo ? "Cambiar foto" : "Elegir foto de archivos"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 block text-sm text-subtle",
					children: hint
				})]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 grid grid-cols-2 gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "secondary",
				disabled: reading,
				onClick: onOpen,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "size-4" }), "Desde archivos"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "secondary",
				disabled: reading,
				onClick: onCamera,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "size-4" }), "Cámara"]
			})]
		})
	] });
}
function Stage({ photo, partner, duo, videoUrl, danceId, phase, hint, elapsed, ratio, widthClass, reading, dancing, videoRef, onPick, onPickPartner, onToggleDance }) {
	const busy = phase === "starting" || phase === "generating";
	const hasPeople = Boolean(photo) || duo && Boolean(partner);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center lg:sticky lg:top-8 lg:min-h-[70vh] lg:items-center lg:self-start",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: cn("relative mx-auto overflow-hidden rounded-[var(--radius-2xl)] bg-elevated shadow-[0_0_0_1px_rgba(255,255,255,0.08)]", widthClass),
			style: { aspectRatio: ratio },
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/studio-floor.jpg",
					alt: "",
					className: "absolute inset-0 size-full object-cover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-bg/80 via-bg/20 to-bg/40" }),
				videoUrl && (phase === "done" || phase === "idle") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
					ref: videoRef,
					src: videoUrl,
					className: "absolute inset-0 size-full object-cover",
					controls: false,
					autoPlay: dancing,
					loop: true,
					playsInline: true
				}, videoUrl) : hasPeople ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-0 flex items-center justify-center gap-3 p-6 pb-24 sm:gap-4 sm:p-8 sm:pb-24",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StagePortrait, {
						src: photo,
						alt: "Persona 1",
						onPick,
						wide: !duo
					}), duo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StagePortrait, {
						src: partner,
						alt: "Persona 2",
						onPick: onPickPartner
					}) : null]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onPick,
					className: "absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex size-12 items-center justify-center rounded-full bg-fg/10",
							children: reading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-5 animate-spin text-accent" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "size-5 text-accent" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-2xl text-fg",
							children: reading ? "Leyendo archivo…" : duo ? "Elige dos fotos" : "Elige una foto"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "max-w-[16rem] text-sm text-muted",
							children: duo ? "Una foto por persona. Esas dos figuras van a bailar juntas." : "Desde archivos o cámara. Esa figura es quien va a bailar."
						})
					]
				}),
				busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "absolute inset-x-0 bottom-[4.75rem] px-4 text-center text-sm text-accent",
					children: [
						hint,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shimmer",
							children: "…"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ml-2 tabular-nums text-xs text-muted",
							children: [elapsed, "s"]
						})
					]
				}) : null,
				hasPeople || videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-x-0 bottom-0 p-3",
					children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						size: "lg",
						variant: "live",
						className: "w-full font-semibold tracking-wide",
						onClick: onToggleDance,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-4" }), "DETENER"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						size: "lg",
						variant: dancing ? "live" : "go",
						className: "w-full font-semibold tracking-wide",
						onClick: onToggleDance,
						children: dancing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-4" }), "DETENER"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 ml-0.5" }), "¡A BAILAR!"] })
					})
				}) : null,
				phase === "done" && videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pointer-events-none absolute left-4 top-4 rounded-full bg-bg/70 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-accent",
					children: ["Listo · ", danceById(danceId).name]
				}) : null
			]
		})
	});
}
function StagePortrait({ src, alt, onPick, wide = false }) {
	if (!src) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: onPick,
		className: "flex h-[62%] w-[34%] flex-col items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-bg/40 text-center shadow-[0_0_0_1px_rgba(255,255,255,0.12)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "size-5 text-accent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "px-2 text-xs text-muted",
			children: "Sube la otra foto"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt,
		className: cn("max-h-[78%] rounded-[var(--radius-xl)] object-cover shadow-[0_24px_60px_rgba(0,0,0,0.55)] outline outline-1 -outline-offset-1 outline-white/15", wide ? "max-w-[70%]" : "w-[38%]")
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Studio, {});
}
//#endregion
export { Home as component };

import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { a as buildPrompt, i as buildDuoPrompt, n as DANCES, o as danceById } from "./dances-BTTO9PcO.mjs";
import { a as string, i as object, n as literal, o as union, t as _enum } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/imagine-video-CsbAUyCV.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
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
var getAiStatus_createServerFn_handler = createServerRpc({
	id: "7971a6082667431fbf2a32a39aa2edf41e7cc14b235bf9d50384ed3284a0ae5c",
	name: "getAiStatus",
	filename: "src/lib/imagine-video.ts"
}, (opts) => getAiStatus.__executeServer(opts));
var getAiStatus = createServerFn({ method: "POST" }).handler(getAiStatus_createServerFn_handler, async () => {
	return { available: Boolean(process.env.XAI_API_KEY) };
});
var startDanceVideo_createServerFn_handler = createServerRpc({
	id: "5bcfd3724870a8f66f04e9a7d439bff6d9085cf7d8d0bb54585689f8fb7e1050",
	name: "startDanceVideo",
	filename: "src/lib/imagine-video.ts"
}, (opts) => startDanceVideo.__executeServer(opts));
var startDanceVideo = createServerFn({ method: "POST" }).validator((input) => StartSchema.parse(input)).handler(startDanceVideo_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "El estudio de video no está disponible en este momento."
	};
	if (!DANCES.some((d) => d.id === data.danceId)) return {
		ok: false,
		error: "Elige un ritmo de la lista."
	};
	if (!data.imageDataUrl.startsWith("data:image/")) return {
		ok: false,
		error: "La foto no es válida."
	};
	const partner = data.partnerDataUrl;
	if (partner && !partner.startsWith("data:image/")) return {
		ok: false,
		error: "La segunda foto no es válida."
	};
	const dance = danceById(data.danceId);
	const prompt = partner ? buildDuoPrompt(dance, data.aspectRatio, data.extra) : buildPrompt(dance, data.aspectRatio, data.extra);
	const payload = partner ? {
		model: "grok-imagine-video-1.5",
		prompt,
		reference_images: [{ url: data.imageDataUrl }, { url: partner }],
		duration: data.duration,
		aspect_ratio: data.aspectRatio,
		resolution: "720p",
		generate_audio: true
	} : {
		model: "grok-imagine-video-1.5",
		prompt,
		image: { url: data.imageDataUrl },
		duration: data.duration,
		aspect_ratio: data.aspectRatio,
		resolution: "720p",
		generate_audio: true
	};
	const res = await fetch("https://api.x.ai/v1/videos/generations", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify(payload)
	});
	if (!res.ok) {
		const detail = await res.text().catch(() => "");
		return {
			ok: false,
			error: mapHttpError(res.status, detail)
		};
	}
	const body = await res.json();
	if (!body.request_id) return {
		ok: false,
		error: "No se pudo iniciar el video. Inténtalo de nuevo."
	};
	return {
		ok: true,
		requestId: body.request_id
	};
});
var pollDanceVideo_createServerFn_handler = createServerRpc({
	id: "7423ab618f657bad0fda1fc258c92466955786beb465b5a1e16885e3cbaa84a2",
	name: "pollDanceVideo",
	filename: "src/lib/imagine-video.ts"
}, (opts) => pollDanceVideo.__executeServer(opts));
var pollDanceVideo = createServerFn({ method: "POST" }).validator((input) => PollSchema.parse(input)).handler(pollDanceVideo_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		status: "failed",
		error: "El estudio de video no está disponible en este momento."
	};
	const res = await fetch(`https://api.x.ai/v1/videos/${encodeURIComponent(data.requestId)}`, { headers: { Authorization: `Bearer ${apiKey}` } });
	if (!res.ok) {
		const detail = await res.text().catch(() => "");
		return {
			status: "failed",
			error: mapHttpError(res.status, detail)
		};
	}
	const body = await res.json();
	const status = body.status ?? "pending";
	if (status === "done") {
		const url = body.video?.url;
		if (!url) return {
			status: "failed",
			error: "El video se generó pero no se pudo abrir."
		};
		return {
			status: "done",
			url
		};
	}
	if (status === "failed" || status === "expired") return {
		status: "failed",
		error: friendlyFail(body.error?.message, body.error?.code)
	};
	return { status: "pending" };
});
function mapHttpError(status, detail = "") {
	const blob = detail.toLowerCase();
	if (blob.includes("spending-limit") || blob.includes("run out of credits") || blob.includes("out of credits")) return "Se acabaron los créditos de video. Recárgalos en grok.com (Uso) y vuelve a pulsar ¡A BAILAR!";
	if (status === 401 || status === 403) return "El estudio de video no está disponible en este momento.";
	if (status === 429) return "Hay mucha demanda. Espera un momento y vuelve a intentarlo.";
	if (status === 400) return "Esta foto o este ritmo no se pudo usar. Prueba con otra toma.";
	return "No se pudo generar el video. Inténtalo de nuevo.";
}
function friendlyFail(message, code) {
	const blob = `${code ?? ""} ${message ?? ""}`.toLowerCase();
	if (blob.includes("spending-limit") || blob.includes("credits")) return "Se acabaron los créditos de video. Recárgalos en grok.com (Uso) y vuelve a pulsar ¡A BAILAR!";
	if (blob.includes("moderat") || blob.includes("safety")) return "Esta foto o este ritmo no se pudo usar. Prueba con otra toma.";
	if (blob.includes("invalid")) return "Revisa la foto y vuelve a intentarlo.";
	return "No se pudo terminar el video. Inténtalo de nuevo.";
}
//#endregion
export { getAiStatus_createServerFn_handler, pollDanceVideo_createServerFn_handler, startDanceVideo_createServerFn_handler };

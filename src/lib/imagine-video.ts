import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { buildDuoPrompt, buildExtendPrompt, buildPrompt, danceById, DANCES } from "./dances";

const StartSchema = z.object({
  imageDataUrl: z.string().min(32).max(2_800_000),
  partnerDataUrl: z.string().min(32).max(2_800_000).optional(),
  danceId: z.string(),
  duration: z.union([z.literal(10), z.literal(15)]),
  aspectRatio: z.enum(["9:16", "1:1", "16:9"]),
  extra: z.string().max(240).optional(),
});

const PollSchema = z.object({
  requestId: z.string().min(8).max(128),
});

export const getAiStatus = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ available: boolean }> => {
    return { available: Boolean(process.env.XAI_API_KEY) };
  },
);

export const startDanceVideo = createServerFn({ method: "POST" })
  .validator((input: unknown) => StartSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return {
        ok: false as const,
        error: "El estudio de video no está disponible en este momento.",
      };
    }

    if (!DANCES.some((d) => d.id === data.danceId)) {
      return { ok: false as const, error: "Elige un ritmo de la lista." };
    }
    if (!data.imageDataUrl.startsWith("data:image/")) {
      return { ok: false as const, error: "La foto no es válida." };
    }
    const partner = data.partnerDataUrl;
    if (partner && !partner.startsWith("data:image/")) {
      return { ok: false as const, error: "La segunda foto no es válida." };
    }

    const dance = danceById(data.danceId);
    const prompt = partner
      ? buildDuoPrompt(dance, data.aspectRatio, data.extra)
      : buildPrompt(dance, data.aspectRatio, data.extra);

    const payload = partner
      ? {
          model: "grok-imagine-video-1.5",
          prompt,
          reference_images: [{ url: data.imageDataUrl }, { url: partner }],
          duration: data.duration,
          aspect_ratio: data.aspectRatio,
          resolution: "720p",
          generate_audio: true,
        }
      : {
          model: "grok-imagine-video-1.5",
          prompt,
          image: { url: data.imageDataUrl },
          duration: data.duration,
          aspect_ratio: data.aspectRatio,
          resolution: "720p",
          generate_audio: true,
        };

    const res = await fetch("https://api.x.ai/v1/videos/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return { ok: false as const, error: mapHttpError(res.status, detail) };
    }

    const body = (await res.json()) as { request_id?: string };
    if (!body.request_id) {
      return {
        ok: false as const,
        error: "No se pudo iniciar el video. Inténtalo de nuevo.",
      };
    }

    return { ok: true as const, requestId: body.request_id };
  });

const ExtendSchema = z.object({
  videoUrl: z.string().min(12).max(16_000),
  danceId: z.string(),
  people: z.union([z.literal(1), z.literal(2)]).optional(),
  extra: z.string().max(240).optional(),
});

export const extendDanceVideo = createServerFn({ method: "POST" })
  .validator((input: unknown) => ExtendSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return {
        ok: false as const,
        error: "El estudio de video no está disponible en este momento.",
      };
    }
    if (!DANCES.some((d) => d.id === data.danceId)) {
      return { ok: false as const, error: "Elige un ritmo de la lista." };
    }
    if (!allowedVideoUrl(data.videoUrl)) {
      return {
        ok: false as const,
        error: "Este video no se puede extender. Genera el baile de nuevo y extiéndelo enseguida.",
      };
    }

    const dance = danceById(data.danceId);
    const people = data.people === 2 ? 2 : 1;
    const res = await fetch("https://api.x.ai/v1/videos/extensions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-imagine-video",
        prompt: buildExtendPrompt(dance, people, data.extra),
        duration: 10,
        video: { url: data.videoUrl },
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return { ok: false as const, error: mapExtendError(res.status, detail) };
    }

    const body = (await res.json()) as { request_id?: string };
    if (!body.request_id) {
      return {
        ok: false as const,
        error: "No se pudo extender el video. Inténtalo de nuevo.",
      };
    }
    return { ok: true as const, requestId: body.request_id };
  });

function allowedVideoUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    const host = url.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host === "0.0.0.0"
    ) {
      return false;
    }
    if (/^(127\.|10\.|192\.168\.|169\.254\.)/.test(host)) return false;
    return host.includes(".");
  } catch {
    return false;
  }
}

function mapExtendError(status: number, detail = ""): string {
  const blob = detail.toLowerCase();
  if (
    blob.includes("spending-limit") ||
    blob.includes("run out of credits") ||
    blob.includes("out of credits")
  ) {
    return "Se acabaron los créditos de video. Recárgalos en grok.com (Uso) y vuelve a pulsar Extender.";
  }
  if (
    blob.includes("too long") ||
    blob.includes("exceed") ||
    blob.includes("longer than") ||
    blob.includes("maximum") ||
    blob.includes("15 second") ||
    blob.includes("15s")
  ) {
    return "Este video ya es muy largo para extenderlo. Extiende el baile recién generado, de hasta 15 segundos.";
  }
  if (status === 401 || status === 403) {
    return "El estudio de video no está disponible en este momento.";
  }
  if (status === 429) {
    return "Hay mucha demanda. Espera un momento y vuelve a intentarlo.";
  }
  if (status === 400) {
    return "No se pudo extender este video. Genera el baile otra vez y pulsa Extender enseguida.";
  }
  return "No se pudo extender el video. Inténtalo de nuevo.";
}

export const pollDanceVideo = createServerFn({ method: "POST" })
  .validator((input: unknown) => PollSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) {
      return {
        status: "failed" as const,
        error: "El estudio de video no está disponible en este momento.",
      };
    }

    const res = await fetch(
      `https://api.x.ai/v1/videos/${encodeURIComponent(data.requestId)}`,
      { headers: { Authorization: `Bearer ${apiKey}` } },
    );

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return { status: "failed" as const, error: mapHttpError(res.status, detail) };
    }

    const body = (await res.json()) as {
      status?: string;
      video?: { url?: string };
      error?: { message?: string; code?: string };
    };

    const status = body.status ?? "pending";

    if (status === "done") {
      const url = body.video?.url;
      if (!url) {
        return {
          status: "failed" as const,
          error: "El video se generó pero no se pudo abrir.",
        };
      }
      return { status: "done" as const, url };
    }

    if (status === "failed" || status === "expired") {
      return {
        status: "failed" as const,
        error: friendlyFail(body.error?.message, body.error?.code),
      };
    }

    return { status: "pending" as const };
  });

function mapHttpError(status: number, detail = ""): string {
  const blob = detail.toLowerCase();
  if (
    blob.includes("spending-limit") ||
    blob.includes("run out of credits") ||
    blob.includes("out of credits")
  ) {
    return "Se acabaron los créditos de video. Recárgalos en grok.com (Uso) y vuelve a pulsar ¡A BAILAR!";
  }
  if (status === 401 || status === 403) {
    return "El estudio de video no está disponible en este momento.";
  }
  if (status === 429) {
    return "Hay mucha demanda. Espera un momento y vuelve a intentarlo.";
  }
  if (status === 400) {
    return "Esta foto o este ritmo no se pudo usar. Prueba con otra toma.";
  }
  return "No se pudo generar el video. Inténtalo de nuevo.";
}

function friendlyFail(message?: string, code?: string): string {
  const blob = `${code ?? ""} ${message ?? ""}`.toLowerCase();
  if (
    blob.includes("spending-limit") ||
    blob.includes("credits")
  ) {
    return "Se acabaron los créditos de video. Recárgalos en grok.com (Uso) y vuelve a pulsar ¡A BAILAR!";
  }
  if (blob.includes("moderat") || blob.includes("safety")) {
    return "Esta foto o este ritmo no se pudo usar. Prueba con otra toma.";
  }
  if (blob.includes("invalid")) {
    return "Revisa la foto y vuelve a intentarlo.";
  }
  return "No se pudo terminar el video. Inténtalo de nuevo.";
}

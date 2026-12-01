import { streamChatCompletion, GatewayError } from "@lovable.dev/ai-gateway";

export const VISION_MODEL = "google/gemini-3.8-flash" as const;

type Part = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };

export async function runVisionJson(system: string, parts: Part[]): Promise<{ ok: true; json: unknown } | { ok: false; reason: "unconfigured" | "failed" }> {
  if (!process.env["LOVABLE_API_KEY"]) return { ok: false, reason: "unconfigured" };
  try {
    const stream = await streamChatCompletion({
      model: VISION_MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: parts },
      ],
      response_format: { type: "json_object" },
    });
    let text = "";
    for await (const ev of stream) {
      const delta = ev.choices?.[0]?.delta?.content;
      if (typeof delta === "string") text += delta;
    }
    const cleaned = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    return { ok: true, json: JSON.parse(cleaned) };
  } catch (e) {
    if (e instanceof GatewayError) console.error("AI gateway error", e.code, e.httpStatus, e.ids);
    else console.error("AI parse error", e);
    const code = e instanceof GatewayError ? e.code : "";
    return { ok: false, reason: /config|auth/i.test(String(code)) ? "unconfigured" : "failed" };
  }
}

export async function imageToDataUrl(blob: Blob) {
  const buf = Buffer.from(await blob.arrayBuffer());
  return `data:${blob.type || "image/jpeg"};base64,${buf.toString("base64")}`;
}

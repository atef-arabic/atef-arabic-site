import { APICallError, createAgentUIStreamResponse, createUIMessageStream, createUIMessageStreamResponse } from "ai";
import type { Context } from "hono";
import { auth } from "../auth";
import { agent } from "./index";
import { quickAnswer } from "./quick-answers";

let unavailableUntil = 0;
const notice = "الردود المفتوحة مش متاحة دلوقتي بسبب رصيد خدمة المساعد. جرّب الأسئلة الجاهزة أو بنك الأسئلة، أو ابعت سؤالك للأستاذ على واتساب.";

function reply(text: string) {
  const id = crypto.randomUUID();
  return createUIMessageStreamResponse({ stream: createUIMessageStream({ execute({ writer }) {
    writer.write({ type: "start" });
    writer.write({ type: "text-start", id });
    writer.write({ type: "text-delta", id, delta: text });
    writer.write({ type: "text-end", id });
    writer.write({ type: "finish" });
  } }) });
}

export async function agentMessages(c: Context) {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ error: "سجّل دخولك الأول" }, 401);
  const body = await c.req.json().catch(() => null);
  const messages = body?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 100) return c.json({ error: "اكتب سؤالًا صالحًا" }, 400);
  const last = messages.at(-1);
  if (last?.role !== "user" || !Array.isArray(last.parts)) return c.json({ error: "اكتب سؤالًا صالحًا" }, 400);
  const text = last.parts.filter((p) => p?.type === "text" && typeof p.text === "string").map((p) => p.text).join(" ").trim();
  if (!text || text.length > 2500) return c.json({ error: "السؤال لازم يكون أقل من ٢٥٠٠ حرف" }, 400);
  const answer = quickAnswer(text);
  if (answer) return reply(`*شرح جاهز*\n\n${answer}`);
  if (Date.now() < unavailableUntil) return reply(notice);
  return createAgentUIStreamResponse({ agent, uiMessages: messages.slice(-20), onError: (error) => {
    if ((APICallError.isInstance(error) && error.statusCode === 402) ||
      (error && typeof error === "object" && "statusCode" in error && error.statusCode === 402)) {
      unavailableUntil = Date.now() + 5 * 60_000;
      return notice;
    }
    console.warn("Ask Atef unavailable", error instanceof Error ? error.name : "UnknownError");
    return "مش قادرين نعرض الرد دلوقتي. جرّب سؤالًا جاهزًا أو تواصل مع الأستاذ.";
  } });
}

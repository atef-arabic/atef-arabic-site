import { useSeo } from "../hooks/use-seo";
import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, RotateCcw, Sparkles, Square } from "lucide-react";
import { Shell } from "../components/layout";
import { Avatar } from "../components/layout";
import { useMe } from "../queries/me";
import { authClient } from "../lib/auth";
import { Link } from "wouter";
import { whatsappLink } from "../lib/whatsapp";
import { cn } from "../lib/utils";

const KEY = "atef.chat.v1";
const SUGGESTIONS = [
  "أعرب: «إنّ العلمَ نورٌ»",
  "إيه الفرق بين التشبيه والاستعارة؟ مع أمثلة",
  "اشرح لي كان وأخواتها بطريقة بسيطة",
  "ما نوع الصورة البيانية في: «رأيتُ أسدًا يخطب»؟",
  "إمتى أكتب الهمزة على السطر؟",
  "اشرح الممنوع من الصرف",
];

function friendlyError(e: Error | undefined) {
  if (!e) return null;
  const m = e.message || "";
  if (/402|paid_plan|payment|plan/i.test(m)) return "المساعد الذكي محتاج تفعيل الخطة المدفوعة لصاحب المنصة. جرّب تاني بعدين.";
  if (/401|سجّل/i.test(m)) return "سجّل دخولك الأول عشان تستخدم المساعد.";
  return m.startsWith("الردود المفتوحة") || m.startsWith("مش قادرين") ? m : "حصلت مشكلة في الرد، جرّب تاني.";
}

function loadHistory(): UIMessage[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export default function Ask() {
  useSeo("اسأل عاطف — مساعد النحو والبلاغة", "مساعد ذكي يرد على أسئلتك في النحو والإعراب والبلاغة على طول.");
  const { me } = useMe();
  const initial = useMemo(loadHistory, []);
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/agent/messages",
        headers: (): Record<string, string> => {
          const t = authClient.managedAuth.getToken();
          return t ? { Authorization: `Bearer ${t}` } : {};
        },
      }),
    [],
  );
  const { messages, sendMessage, status, error, stop, setMessages, clearError } = useChat({ transport, messages: initial });
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";
  const last = messages[messages.length - 1];
  const thinking =
    status === "submitted" ||
    (status === "streaming" && (last?.role !== "assistant" || !last.parts.some((p) => p.type === "text" && p.text.trim())));

  useEffect(() => {
    if (status === "ready" || status === "error") localStorage.setItem(KEY, JSON.stringify(messages.slice(-40)));
  }, [messages, status]);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, status]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    clearError();
    sendMessage({ text: t });
    setInput("");
  };

  const reset = () => {
    setMessages([]);
    localStorage.removeItem(KEY);
    clearError();
  };

  const err = friendlyError(error);

  return (
    <Shell>
      <div className="wrap grid gap-10 py-10 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-6">
            <div className="label mb-2 flex items-center gap-2">
              <Sparkles className="size-4 text-crimson" /> اسأل عاطف
            </div>
            <h1 className="text-[30px] font-extrabold md:text-[38px]">مساعدك في النحو والبلاغة.</h1>
            <p className="mt-3 text-[15px] text-mute">
              جرّب الشروحات الجاهزة تحت. الأسئلة المفتوحة بتعتمد على توفّر خدمة المساعد.
            </p>
            <div className="mt-6 space-y-px bg-line">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} disabled={busy} className="block w-full bg-white px-4 py-3 text-right text-[14px] hover:bg-bone">
                  {s}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Link className="link-u" href="/bank">بنك الأسئلة</Link>
              <a className="link-u" href={whatsappLink("السلام عليكم يا أستاذ عاطف، عندي سؤال في العربي.")} target="_blank" rel="noopener noreferrer">اسأل الأستاذ على واتساب</a>
            </div>
            {messages.length > 0 && (
              <button onClick={reset} className="btn-ghost btn-sm mt-4">
                <RotateCcw className="size-4" /> محادثة جديدة
              </button>
            )}
          </div>
        </aside>
        <div className="flex min-h-[70vh] flex-col border border-ink lg:col-span-8">
          <div className="flex-1 space-y-6 overflow-y-auto p-5 md:p-7">
            {!messages.length && (
              <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                <span className="font-ruqaa text-[72px] leading-none" style={{ fontFamily: "var(--font-ruqaa)" }}>
                  اسأل<span className="text-crimson">.</span>
                </span>
                <p className="mt-4 max-w-sm text-[15px] text-mute">مفيش سؤال غلط. ابدأ بأي حاجة واقفة قدامك في العربي.</p>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
                {m.role === "user" ? (
                  <Avatar name={me?.name} image={me?.image} size={32} />
                ) : (
                  <span className="flex size-8 shrink-0 items-center justify-center bg-crimson font-ruqaa text-[18px] text-white" style={{ fontFamily: "var(--font-ruqaa)" }}>
                    ع
                  </span>
                )}
                <div className={cn("max-w-[85%]", m.role === "user" ? "bg-ink px-4 py-2.5 text-white" : "prose-ar")}>
                  {m.parts.map((p, i) =>
                    p.type === "text" ? (
                      m.role === "user" ? (
                        <p key={i} className="whitespace-pre-line text-[15px]">
                          {p.text}
                        </p>
                      ) : (
                        <ReactMarkdown key={i} remarkPlugins={[remarkGfm]}>
                          {p.text}
                        </ReactMarkdown>
                      )
                    ) : null,
                  )}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex gap-3">
                <span className="flex size-8 items-center justify-center bg-crimson text-white">ع</span>
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-2 animate-pulse bg-ink" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
              </div>
            )}
            {err && <div className="border-r-2 border-crimson bg-heat-1 px-3 py-2 text-[14px] text-crimson-deep">{err}</div>}
            <div ref={end} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-end gap-2 border-t border-ink p-3"
          >
            <textarea aria-label="اكتب سؤالك"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1} maxLength={2500}
              placeholder="اكتب سؤالك هنا…"
              className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2.5 text-[15.5px] outline-none"
            />
            {busy ? (
              <button type="button" onClick={stop} className="btn-line btn-sm h-11 w-11" aria-label="إيقاف">
                <Square className="size-4" />
              </button>
            ) : (
              <button type="submit" disabled={!input.trim()} className="btn-crimson h-11 w-11 !p-0" aria-label="إرسال">
                <ArrowUp className="size-5" />
              </button>
            )}
          </form>
        </div>
      </div>
    </Shell>
  );
}

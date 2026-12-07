import { useRef, useState } from "react";
import { FileText, Film, Image as ImageIcon, Upload, X } from "lucide-react";
import { uploadFile } from "../lib/upload";
import { errMsg } from "../lib/format";

const ICONS = { videos: Film, pdfs: FileText, images: ImageIcon, previews: Film };
const ACCEPT = { videos: "video/*", pdfs: "application/pdf", images: "image/*", previews: "video/mp4" };

export function Uploader({
  folder,
  value,
  onChange,
  onBusyChange,
  label,
}: {
  folder: "videos" | "pdfs" | "images" | "previews";
  value?: string | null;
  onChange: (url: string | null, name?: string) => void;
  onBusyChange?: (busy: boolean) => void;
  label: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const Icon = ICONS[folder];

  const pick = async (file?: File) => {
    if (!file) return;
    setError(null);
    setProgress(0);
    onBusyChange?.(true);
    try {
      const url = await uploadFile(file, folder, setProgress);
      onChange(url, file.name);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setProgress(null);
      onBusyChange?.(false);
    }
  };

  return (
    <div>
      <div className="mb-1.5 text-[13px] font-semibold">{label}</div>
      {value ? (
        <div className="flex items-center gap-3 border border-line bg-bone px-3 py-2.5">
          <Icon className="size-4 shrink-0 text-crimson" />
          <span className="min-w-0 flex-1 truncate text-[13px]" dir="ltr">{value.split("/").pop()}</span>
          <button type="button" onClick={() => onChange(null)} className="text-mute hover:text-crimson" aria-label="حذف">
            <X className="size-4" />
          </button>
        </div>
      ) : progress !== null ? (
        <div className="border border-line px-3 py-3">
          <div className="mb-2 flex justify-between text-[13px]">
            <span>جاري الرفع…</span>
            <span>{progress.toLocaleString("ar-EG")}٪</span>
          </div>
          <div className="h-1.5 bg-bone">
            <div className="h-full bg-crimson transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pick(e.dataTransfer.files[0]);
          }}
          className="flex w-full items-center justify-center gap-2 border border-dashed border-input px-3 py-5 text-[14px] text-mute transition-colors hover:border-ink hover:text-ink"
        >
          <Upload className="size-4" /> اسحب الملف هنا أو اضغط للاختيار
        </button>
      )}
      {error && <div className="mt-1 text-[12px] text-crimson">{error}</div>}
      <input aria-label="اختيار ملف" ref={input} type="file" hidden accept={ACCEPT[folder]} onChange={(e) => {
        const file = e.currentTarget.files?.[0];
        e.currentTarget.value = "";
        void pick(file);
      }} />
    </div>
  );
}

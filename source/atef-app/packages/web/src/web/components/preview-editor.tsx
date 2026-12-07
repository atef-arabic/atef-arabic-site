import { useState } from "react";
import { ErrorBox, Spinner } from "./common";
import { Uploader } from "./uploader";
import { useHomePreview, useSaveHomePreview } from "../queries/home";

export function PreviewEditor() {
  const { data, error, isPending } = useHomePreview();
  const save = useSaveHomePreview();
  const [draft, setDraft] = useState<string | null | undefined>();
  const [uploading, setUploading] = useState(false);
  const key = draft === undefined ? data?.key ?? null : draft;
  return <section className="mb-6 max-w-2xl border border-line p-5">
    <h2 className="text-lg font-extrabold">فيديو التجربة على الرئيسية</h2>
    <p className="my-2 text-sm text-mute">ارفع فيديو MP4 واضغط «حفظ الفيديو». الفيديو ده متاح لكل الزوار، ومش بيغيّر صلاحيات فيديوهات الكورسات.</p>
    {isPending ? <Spinner /> : data && <form className="mt-4 space-y-3" onSubmit={(e) => {
      e.preventDefault();
      if (!uploading && !save.isPending && draft !== undefined) save.mutate({ key: draft }, { onSuccess: () => setDraft(undefined) });
    }}>
      <fieldset disabled={save.isPending}>
        <Uploader folder="previews" label="ملف الفيديو (MP4)" value={key} onBusyChange={setUploading} onChange={(value) => { save.reset(); setDraft(value); }} />
      </fieldset>
      <button className="btn-ink btn-sm" disabled={uploading || save.isPending || draft === undefined || key === data.key}>{save.isPending && <Spinner />} حفظ الفيديو</button>
      {save.isSuccess && <output className="ms-3 text-sm">تم تحديث فيديو الرئيسية.</output>}
    </form>}
    <ErrorBox error={error ?? save.error} />
  </section>;
}

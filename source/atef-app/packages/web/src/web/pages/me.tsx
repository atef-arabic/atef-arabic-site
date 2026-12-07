import { useSeo } from "../hooks/use-seo";
import { Shell } from "../components/layout";
import { Avatar } from "../components/layout";
import { ErrorBox, PageLoader, Reveal } from "../components/common";
import { ReportView } from "../components/report";
import { useMe, useReport, useSetStage } from "../queries/me";
import { STAGES } from "../lib/format";
import { cn } from "../lib/utils";

export default function Me() {
  useSeo("حسابي", undefined, { noindex: true });
  const { me } = useMe();
  const report = useReport();
  const setStage = useSetStage();

  return (
    <Shell>
      <section className="border-b border-line">
        <div className="wrap grid gap-8 py-12 md:grid-cols-12">
          <Reveal className="flex items-center gap-5 md:col-span-7">
            <Avatar name={me?.name} image={me?.image} size={72} />
            <div>
              <div className="label">لوحتي</div>
              <h1 className="text-[30px] font-extrabold md:text-[40px]">أهلًا، {me?.name?.split(" ")[0] ?? ""}</h1>
              <div className="text-[14px] text-mute" dir="ltr">
                {me?.email}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-5">
            <div className="label mb-2">مرحلتك الدراسية</div>
            <div className="grid grid-cols-3 border border-ink">
              {STAGES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStage.mutate({ stage: s.id })}
                  className={cn(
                    "py-2.5 text-[14px] font-semibold transition-colors",
                    me?.stage === s.id ? "bg-ink text-white" : "hover:bg-bone",
                  )}
                >
                  {s.short}
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
      <div className="wrap py-12">
        <ErrorBox error={report.error} />
        {report.isLoading || !report.data ? <PageLoader /> : <ReportView report={report.data} linkAttempts />}
      </div>
    </Shell>
  );
}

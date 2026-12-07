import { useSeo } from "../hooks/use-seo";
import { useParams } from "wouter";
import { Shell } from "../components/layout";
import { ErrorBox, PageLoader } from "../components/common";
import { ResultView } from "../components/review";
import { useAttempt } from "../queries/exams";

export default function Attempt() {
  useSeo("نتيجة الامتحان", undefined, { noindex: true });
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useAttempt(Number(id));
  if (isLoading) return <Shell><PageLoader /></Shell>;
  if (error || !data)
    return (
      <Shell>
        <div className="wrap py-16"><ErrorBox error={error ?? "المحاولة مش موجودة"} /></div>
      </Shell>
    );
  return (
    <Shell>
      <ResultView title={data.examTitle} score={data.score} total={data.total} review={data.review} pdfUrl={data.pdfUrl} />
    </Shell>
  );
}

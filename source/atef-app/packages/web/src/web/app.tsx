import { useSeo } from "./hooks/use-seo";
import { lazy, Suspense, type ComponentType } from "react";
import { Link, Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback } from "@runablehq/website-runtime";
import { ProtectedRoute, Shell } from "./components/layout";
import { PageLoader } from "./components/common";
import Index from "./pages/index";

const SignIn = lazy(() => import("./pages/sign-in"));
const Access = lazy(() => import("./pages/access"));
const AdminSubscriptions = lazy(() => import("./pages/admin/subscriptions"));
const Courses = lazy(() => import("./pages/courses"));
const Course = lazy(() => import("./pages/course"));
const Lesson = lazy(() => import("./pages/lesson"));
const Exams = lazy(() => import("./pages/exams"));
const Exam = lazy(() => import("./pages/exam"));
const Attempt = lazy(() => import("./pages/attempt"));
const Bank = lazy(() => import("./pages/bank"));
const Me = lazy(() => import("./pages/me"));
const Ask = lazy(() => import("./pages/ask"));
const AdminHome = lazy(() => import("./pages/admin/index"));
const AdminCourses = lazy(() => import("./pages/admin/courses"));
const AdminCourse = lazy(() => import("./pages/admin/course"));
const AdminExams = lazy(() => import("./pages/admin/exams"));
const AdminExam = lazy(() => import("./pages/admin/exam"));
const AdminBank = lazy(() => import("./pages/admin/bank"));
const AdminStudents = lazy(() => import("./pages/admin/students"));
const AdminStudent = lazy(() => import("./pages/admin/student"));

const guard = (C: ComponentType) => () => (
  <ProtectedRoute>
    <C />
  </ProtectedRoute>
);
const PExam = guard(Exam);
const PAttempt = guard(Attempt);
const PMe = guard(Me);
const PAsk = guard(Ask);

function NotFound() {
  useSeo("الصفحة مش موجودة", undefined, { noindex: true });
  return (
    <Shell>
      <div className="wrap flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="font-display text-[120px] font-extrabold leading-none text-crimson">٤٠٤</div>
        <h1 className="mt-4 text-2xl font-bold">الصفحة دي مش موجودة</h1>
        <p className="mt-2 text-mute">يمكن الرابط اتغيّر أو اتكتب غلط.</p>
        <Link href="/" className="btn-ink mt-6">
          ارجع للرئيسية
        </Link>
      </div>
    </Shell>
  );
}

function App() {
  return (
    <Provider>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          <Route path="/" component={Index} />
          <Route path="/sign-in" component={SignIn} />
          <Route path="/access" component={Access} />
          <Route path="/courses" component={Courses} />
          <Route path="/courses/:id" component={Course} />
          <Route path="/lessons/:id" component={Lesson} />
          <Route path="/exams" component={Exams} />
          <Route path="/exams/:id" component={PExam} />
          <Route path="/attempts/:id" component={PAttempt} />
          <Route path="/bank" component={Bank} />
          <Route path="/me" component={PMe} />
          <Route path="/ask" component={PAsk} />
          <Route path="/admin" component={AdminHome} />
          <Route path="/admin/subscriptions" component={AdminSubscriptions} />
          <Route path="/admin/subscriptions/:requestId" component={AdminSubscriptions} />
          <Route path="/admin/courses" component={AdminCourses} />
          <Route path="/admin/courses/:id" component={AdminCourse} />
          <Route path="/admin/exams" component={AdminExams} />
          <Route path="/admin/exams/:id" component={AdminExam} />
          <Route path="/admin/bank" component={AdminBank} />
          <Route path="/admin/students" component={AdminStudents} />
          <Route path="/admin/students/:id" component={AdminStudent} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
    </Provider>
  );
}

export default App;

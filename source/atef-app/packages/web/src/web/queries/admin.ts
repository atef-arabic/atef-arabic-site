import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: orpc.admin.key() });
    qc.invalidateQueries({ queryKey: orpc.catalog.key() });
    qc.invalidateQueries({ queryKey: orpc.exams.key() });
  };
}

export const useAdminOverview = () => useQuery(orpc.admin.overview.queryOptions());
export const useAdminCourses = () => useQuery(orpc.admin.courses.queryOptions());
export const useAdminCourse = (id: number) => useQuery(orpc.admin.course.queryOptions({ input: { id } }));
export const useAdminLessons = () => useQuery(orpc.admin.allLessons.queryOptions());
export const useAdminQuestions = (input: { stage?: string; branch?: string; grade?: number; term?: number; q?: string }) =>
  useQuery(orpc.admin.questions.queryOptions({ input }));
export const useAdminExams = () => useQuery(orpc.admin.exams.queryOptions());
export const useAdminExam = (id: number) => useQuery(orpc.admin.exam.queryOptions({ input: { id } }));
export const useAdminStudents = (q?: string) => useQuery(orpc.admin.students.queryOptions({ input: { q } }));
export const useAdminStudent = (id: string) => useQuery(orpc.admin.student.queryOptions({ input: { id } }));

export function useAdminMutations() {
  const onSuccess = useInvalidate();
  const o = { onSuccess };
  return {
    createCourse: useMutation(orpc.admin.createCourse.mutationOptions(o)),
    updateCourse: useMutation(orpc.admin.updateCourse.mutationOptions(o)),
    deleteCourse: useMutation(orpc.admin.deleteCourse.mutationOptions(o)),
    createLesson: useMutation(orpc.admin.createLesson.mutationOptions(o)),
    updateLesson: useMutation(orpc.admin.updateLesson.mutationOptions(o)),
    deleteLesson: useMutation(orpc.admin.deleteLesson.mutationOptions(o)),
    createQuestion: useMutation(orpc.admin.createQuestion.mutationOptions(o)),
    updateQuestion: useMutation(orpc.admin.updateQuestion.mutationOptions(o)),
    deleteQuestion: useMutation(orpc.admin.deleteQuestion.mutationOptions(o)),
    createExam: useMutation(orpc.admin.createExam.mutationOptions(o)),
    updateExam: useMutation(orpc.admin.updateExam.mutationOptions(o)),
    deleteExam: useMutation(orpc.admin.deleteExam.mutationOptions(o)),
    addExamQuestion: useMutation(orpc.admin.addExamQuestion.mutationOptions(o)),
    attachQuestions: useMutation(orpc.admin.attachQuestions.mutationOptions(o)),
    detachQuestion: useMutation(orpc.admin.detachQuestion.mutationOptions(o)),
    setRole: useMutation(orpc.admin.setRole.mutationOptions(o)),
  };
}

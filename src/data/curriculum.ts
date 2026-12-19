import type { CefrLevel, Course, Lesson, VocabItem } from '../types/curriculum';
import { courseA0 } from './courses/a0';
import { courseA1 } from './courses/a1';
import { courseA2 } from './courses/a2';
import { courseB1 } from './courses/b1';

export const COURSES: Course[] = [courseA0, courseA1, courseA2, courseB1];

export const ALL_LESSONS: Lesson[] = COURSES.flatMap((c) =>
  c.units.flatMap((u) => u.lessons)
);

export function getCourseById(courseId: string): Course | undefined {
  return COURSES.find((c) => c.id === courseId);
}

export function getCourseByLevel(level: CefrLevel): Course | undefined {
  return COURSES.find((c) => c.level === level);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === lessonId);
}

export function getCourseForLesson(lessonId: string): Course | undefined {
  return COURSES.find((c) =>
    c.units.some((u) => u.lessons.some((l) => l.id === lessonId))
  );
}

export function getNextLesson(currentLessonId: string): Lesson | undefined {
  const idx = ALL_LESSONS.findIndex((l) => l.id === currentLessonId);
  if (idx === -1 || idx + 1 >= ALL_LESSONS.length) return undefined;
  return ALL_LESSONS[idx + 1];
}

export function getAllVocab(): { vocab: VocabItem; lessonId: string; level: CefrLevel }[] {
  const list: { vocab: VocabItem; lessonId: string; level: CefrLevel }[] = [];
  for (const lesson of ALL_LESSONS) {
    for (const vocab of lesson.vocab) {
      list.push({ vocab, lessonId: lesson.id, level: lesson.level });
    }
  }
  return list;
}

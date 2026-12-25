/** @typedef {import('./content-schema.js').LessonContent} LessonContent */

/**
 * Every written lesson's content, keyed by `<mon>/lop-N/<chuong>/<bai>`. Eager,
 * but server only: lesson data never ships as code. The chapter and lesson
 * loads share this one glob.
 * @type {Record<string, LessonContent>}
 */
export const lessonContents = Object.fromEntries(
  Object.entries(
    /** @type {Record<string, LessonContent>} */ (
      import.meta.glob('/src/lib/lessons/*/*/*/*/content.vi.js', {
        eager: true,
        import: 'default',
      })
    ),
  ).map(([path, content]) => [
    path.replace(/^\/src\/lib\/lessons\//, '').replace(/\/content\.vi\.js$/, ''),
    content,
  ]),
);

import { COURSES, itemCourse } from '@/data/courses';

/** Course picker used on notes, questions, videos and mock tests. */
export default function CourseSelect({ value, grade, id = 'course', onChange }: { value?: string | null; grade?: number | null; id?: string; onChange?: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="label">Course</label>
      <select id={id} name="course" className="input" defaultValue={itemCourse({ course: value, grade })} onChange={onChange ? (e) => onChange(e.target.value) : undefined}>
        {COURSES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
      </select>
    </div>
  );
}

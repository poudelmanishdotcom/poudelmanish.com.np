/* Courses and their syllabus. Chapter names here are what notes are linked to
   (Admin → Notes → "Syllabus chapters this note covers"). */

export type Unit = [name: string, chapters: string[]];
export interface CourseGroup { title?: string; sub?: string; exam?: string; units: Unit[] }
export interface Course {
  id: string; big: string; title: string; short: string; desc: string; format: string;
  paper: [string, number][]; groups: CourseGroup[];
}

export const COURSES: Course[] = [
  { id: 'neb-11', big: '11', title: 'NEB Grade 11', short: 'Grade 11', desc: 'Mechanics, heat, geometrical optics, electricity and modern physics',
    format: '75 marks, 3 hours', paper: [['11 MCQs', 11], ['8 short answers', 40], ['3 long answers', 24]],
    groups: [{ units: [
      ['Mechanics', ['Physical quantities', 'Vectors', 'Kinematics', 'Dynamics', 'Work, energy and power', 'Circular motion', 'Gravitation', 'Elasticity']],
      ['Heat and thermodynamics', ['Heat and temperature', 'Thermal expansion', 'Quantity of heat', 'Rate of heat flow', 'Ideal gas']],
      ['Geometrical optics', ['Reflection at curved mirrors', 'Refraction at plane surfaces', 'Refraction through prisms', 'Lenses', 'Dispersion']],
      ['Electricity and magnetism', ['Electric charges', 'Electric field', 'Potential and potential energy', 'Capacitors', 'DC circuits']],
      ['Modern physics', ['Nuclear physics', 'Solids', 'Recent trends in physics']]] }] },
  { id: 'neb-12', big: '12', title: 'NEB Grade 12', short: 'Grade 12', desc: 'Rotation, thermodynamics, waves, magnetism and modern physics',
    format: '75 marks, 3 hours', paper: [['11 MCQs', 11], ['8 short answers', 40], ['3 long answers', 24]],
    groups: [{ units: [
      ['Mechanics', ['Rotational dynamics', 'Periodic motion', 'Fluid statics']],
      ['Heat and thermodynamics', ['First law of thermodynamics', 'Second law of thermodynamics']],
      ['Waves and optics', ['Wave motion', 'Mechanical waves', 'Waves in pipes and strings', 'Acoustic phenomena', 'Nature and propagation of light', 'Interference', 'Diffraction', 'Polarization']],
      ['Electricity and magnetism', ['Electrical circuits', 'Thermoelectric effects', 'Magnetic field', 'Magnetic properties of materials', 'Electromagnetic induction', 'Alternating currents']],
      ['Modern physics', ['Electrons', 'Photons', 'Semiconductor devices', 'Quantization of energy', 'Radioactivity and nuclear reaction', 'Recent trends in physics']]] }] },
  { id: 'a-level', big: 'AS/A', title: 'AS & A Level', short: 'AS & A Level', desc: 'Cambridge 9702, from kinematics to nuclear and medical physics',
    format: 'Papers 1 to 5', paper: [['Paper 1, MCQ', 40], ['Paper 2, AS structured', 60], ['Paper 3, Practical', 40], ['Paper 4, A Level', 100], ['Paper 5, Planning', 30]],
    groups: [
      { title: 'AS Level', sub: 'Topics 1 to 11', units: [['AS topics', ['Physical quantities and units', 'Kinematics', 'Dynamics', 'Forces, density and pressure', 'Work, energy and power', 'Deformation of solids', 'Waves', 'Superposition', 'Electricity', 'DC circuits', 'Particle physics']]] },
      { title: 'A Level', sub: 'Topics 12 to 25', units: [['A Level topics', ['Motion in a circle', 'Gravitational fields', 'Temperature', 'Ideal gases', 'Thermodynamics', 'Oscillations', 'Electric fields', 'Capacitance', 'Magnetic fields', 'Alternating currents', 'Quantum physics', 'Nuclear physics', 'Medical physics', 'Astronomy and cosmology']]] }] },
  { id: 'ctevt', big: 'CTEVT', title: 'CTEVT Diploma', short: 'CTEVT', desc: 'Engineering Physics, Part I and Part II, by semester',
    format: '60 marks, 3 hours', paper: [['Group A, long', 24], ['Group B, short', 12], ['Group C, numericals', 24]],
    groups: [
      { title: 'Part I', sub: 'First semester', units: [
        ['Mechanics', ['Units and measurement', 'Scalars and vectors', 'Kinematics', 'Newton’s laws of motion', 'Uniform circular motion', 'Work, energy and power', 'Gravity and gravitation', 'Simple harmonic motion', 'Rotation of rigid bodies']],
        ['Heat and thermodynamics', ['Quantity of heat', 'Change of phase and hygrometry', 'Thermal expansion', 'Transfer of heat', 'Gas laws and kinetic theory', 'Thermodynamics']],
        ['Optics', ['Reflection by plane surfaces', 'Reflection by spherical surfaces', 'Refraction through plane surfaces', 'Refraction through prisms and lenses']],
        ['Magnetism', ['Magnets and magnetic fields', 'Terrestrial magnetism', 'Magnetic properties of materials']]] },
      { title: 'Part II', sub: 'Second semester', units: [
        ['Electricity and electromagnetism', ['Electrostatics and capacitors', 'Current electricity', 'Magnetic effect of current', 'Alternating current']],
        ['Waves and optics', ['Wave motion', 'Sound waves', 'Physical optics']],
        ['Properties of matter', ['Elasticity', 'Surface tension', 'Viscosity']],
        ['Modern physics', ['Atomic physics', 'Semiconductors', 'Nuclear physics']]] }] },
  { id: 'technical', big: 'Tech', title: 'Technical Grade 11 & 12', short: 'Technical', desc: 'Physics for the technical and vocational stream',
    format: '75 marks, 3 hours', paper: [['11 MCQs', 11], ['8 short answers', 40], ['3 long answers', 24]],
    groups: [
      { title: 'Grade 11', sub: 'Technical and vocational stream', units: [
        ['Mechanics', ['Physical quantities', 'Vectors', 'Kinematics', 'Dynamics', 'Work, energy and power', 'Circular motion', 'Gravitation', 'Elasticity']],
        ['Heat and thermodynamics', ['Heat and temperature', 'Thermal expansion', 'Quantity of heat', 'Rate of heat flow']],
        ['Waves and optics', ['Reflection at curved mirrors', 'Refraction at plane surfaces', 'Refraction through prisms', 'Lenses', 'Dispersion']],
        ['Electricity and magnetism', ['Electric charges', 'Electric field', 'Potential', 'Electrical circuits', 'Magnetic properties of materials']],
        ['Modern physics', ['Nuclear physics', 'Electrons']]] },
      { title: 'Grade 12', sub: 'Technical and vocational stream', units: [
        ['Mechanics', ['Rotational dynamics', 'Periodic motion', 'Fluid statics']],
        ['Heat and thermodynamics', ['First law of thermodynamics']],
        ['Waves and optics', ['Wave motion', 'Mechanical waves', 'Waves in pipes and strings', 'Acoustic phenomena', 'Wave nature of light']],
        ['Electricity and magnetism', ['DC circuits', 'Magnetic field', 'Capacitors', 'Alternating currents']],
        ['Modern physics', ['Photons', 'Semiconductor devices', 'Quantization of energy']]] }] },
];

export const COURSE_IDS = COURSES.map((c) => c.id);
export const courseOf = (id: string | null | undefined) => COURSES.find((c) => c.id === id);
export const courseLabel = (id: string | null | undefined) => courseOf(id)?.title ?? 'General';

export const chapterSlug = (s: string) =>
  s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Every chapter name across all courses, sorted, without repeats. */
export const ALL_CHAPTERS = [...new Set(COURSES.flatMap((c) => c.groups.flatMap((g) => g.units.flatMap((u) => u[1]))))].sort();

export function findChapter(courseId: string, slug: string) {
  const c = courseOf(courseId);
  if (!c) return null;
  for (const g of c.groups) for (const u of g.units) for (const name of u[1]) if (chapterSlug(name) === slug) return { course: c, group: g, unit: u[0], name };
  return null;
}

/** Map an old Class 11/12 grade to a course id. */
export const gradeToCourse = (g: number | null | undefined) => (g === 11 ? 'neb-11' : 'neb-12');

/** Course of a note, question, video or test; older rows only have a grade. */
export const itemCourse = (x: { course?: string | null; grade?: number | null }) => x.course || (x.grade === 11 ? 'neb-11' : 'neb-12');

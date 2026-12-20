// Content from the single-page HTML version of the site, in the shape the database uses.
// Merged into src/data/seed.json by scripts/merge-v4.mjs.

export const TOPICS = {
  vectors: { title: 'Vectors', names: ['Vectors', 'Scalars and vectors'], unit: 'Mechanics', lab: 'slope',
    points: ['A vector has size and direction. A scalar has only size.', 'Split a vector into two parts at right angles, work with each part, then combine them.'],
    eq: [['Horizontal part', 'F_x = F\\cos\\theta'], ['Vertical part', 'F_y = F\\sin\\theta'], ['Resultant of two vectors', 'R^2 = A^2 + B^2 + 2AB\\cos\\theta']],
    mcq: [['Forces of 3 N and 4 N act at right angles. Their resultant is:', ['1 N', '5 N', '7 N', '12 N'], 1, 'At right angles, $R^2 = 3^2 + 4^2 = 25$, so $R = 5$ N.'],
      ['A 50 N force acts at 37° above the horizontal. Its horizontal part is about:', ['30 N', '37 N', '40 N', '50 N'], 2, '$50 \\times \\cos 37° = 39.9$ N, which is about 40 N.'],
      ['Two equal vectors have a resultant the same size as each of them. The angle between them is:', ['60°', '90°', '120°', '180°'], 2, 'Put $R = A = B$ in $R^2 = A^2 + B^2 + 2AB\\cos\\theta$. Then $\\cos\\theta = -\\tfrac12$ and $\\theta = 120°$.']] },
  kinematics: { title: 'Kinematics and projectiles', names: ['Kinematics'], unit: 'Mechanics', lab: 'projectile',
    points: ['A projectile moves under gravity alone. Its horizontal velocity stays constant.', 'Its vertical velocity changes by $g$ every second. Treat the two directions separately.', 'The area under a velocity-time graph is the displacement.'],
    eq: [['Time of flight', 'T = \\dfrac{2u\\sin\\theta}{g}'], ['Greatest height', 'H = \\dfrac{u^2\\sin^2\\theta}{2g}'], ['Range', 'R = \\dfrac{u^2\\sin 2\\theta}{g}']],
    mcq: [['Two balls are kicked at the same speed, one at 30° and one at 60°. Which lands further away?', ['The ball at 60°', 'The ball at 30°', 'Both land at the same distance', 'It depends on their masses'], 2, 'Range depends on $\\sin 2\\theta$. Twice 30° is 60° and twice 60° is 120°, and both have the same sine.'],
      ['At the highest point of its path, a projectile’s velocity is:', ['Zero', 'Horizontal only', 'Vertical only', 'Equal to its launch velocity'], 1, 'Only the vertical part is zero at the top. The horizontal part never changes.'],
      ['A car speeds up steadily from rest to 12 m/s in 4 s, then keeps that speed for 4 s. How far does it go?', ['48 m', '72 m', '84 m', '96 m'], 1, 'Area under the graph: $\\tfrac12 \\times 4 \\times 12 + 4 \\times 12 = 24 + 48 = 72$ m.']] },
  dynamics: { title: 'Dynamics', names: ['Dynamics', 'Newton’s laws of motion'], unit: 'Mechanics', lab: 'slope',
    points: ['Force is the rate of change of momentum.', 'When no outside force acts, total momentum stays the same.'],
    eq: [['Newton’s second law', 'F = ma'], ['Conservation of momentum', 'm_1u_1 + m_2u_2 = m_1v_1 + m_2v_2']],
    mcq: [['A net force of 10 N acts on a 2 kg body. Its acceleration is:', ['0.2 m/s²', '5 m/s²', '12 m/s²', '20 m/s²'], 1, '$a = F/m = 10/2 = 5$ m/s².'],
      ['The two forces in Newton’s third law act on:', ['The same body', 'Different bodies', 'Only bodies at rest', 'Only moving bodies'], 1, 'They act on two different bodies, so they never cancel each other.'],
      ['A 20 g bullet at 400 m/s stops inside a 1.98 kg block at rest. Their common velocity is:', ['2 m/s', '4 m/s', '8 m/s', '40 m/s'], 1, '$0.02 \\times 400 = 2 \\times v$, so $v = 4$ m/s.']] },
  work: { title: 'Work, energy and power', names: ['Work, energy and power'], unit: 'Mechanics', lab: '',
    points: ['Work done by the net force equals the change in kinetic energy.', 'Power is the rate of doing work.'],
    eq: [['Work', 'W = Fs\\cos\\theta'], ['Kinetic energy', 'KE = \\tfrac12 mv^2'], ['Power', 'P = \\dfrac{W}{t}']],
    mcq: [['A body’s speed doubles. Its kinetic energy becomes:', ['The same', 'Twice as large', 'Four times as large', 'Eight times as large'], 2, 'Kinetic energy depends on $v^2$, and $2^2 = 4$.'],
      ['A 60 kg student climbs 3 m of stairs in 6 s. Take g = 10 m/s². The useful power is:', ['30 W', '180 W', '300 W', '1800 W'], 2, '$P = mgh/t = 60 \\times 10 \\times 3 / 6 = 300$ W.'],
      ['The work done by the centripetal force in uniform circular motion is:', ['Positive', 'Negative', 'Zero', 'Equal to the kinetic energy'], 2, 'The force is always at right angles to the motion, so it does no work.']] },
  circular: { title: 'Circular motion', names: ['Circular motion', 'Uniform circular motion', 'Motion in a circle'], unit: 'Mechanics', lab: '',
    points: ['Velocity keeps changing direction, so the body accelerates even at constant speed.', 'The acceleration points towards the centre.'],
    eq: [['Linear and angular speed', 'v = \\omega r'], ['Centripetal acceleration', 'a = \\dfrac{v^2}{r}'], ['Centripetal force', 'F = \\dfrac{mv^2}{r}']],
    mcq: [['The speed of a body moving in a circle doubles. The centripetal force becomes:', ['Half', 'The same', 'Twice as large', 'Four times as large'], 3, '$F = mv^2/r$, so doubling $v$ makes $F$ four times as large.'],
      ['In uniform circular motion the acceleration points:', ['Along the motion', 'Towards the centre', 'Away from the centre', 'Nowhere, it is zero'], 1, 'Only the direction of velocity changes, and that change is towards the centre.'],
      ['A wheel turns once every 2 s. Its angular velocity is:', ['π/2 rad/s', 'π rad/s', '2π rad/s', '4π rad/s'], 1, '$\\omega = 2\\pi/T = 2\\pi/2 = \\pi$ rad/s.']] },
  shm: { title: 'Simple harmonic motion', names: ['Periodic motion', 'Simple harmonic motion', 'Oscillations'], unit: 'Mechanics', lab: 'pendulum',
    points: ['In simple harmonic motion the acceleration is proportional to displacement and points to the middle.', 'A simple pendulum’s period depends on its length and on $g$, for small swings.'],
    eq: [['Condition for SHM', 'a = -\\omega^2 x'], ['Simple pendulum', 'T = 2\\pi\\sqrt{\\dfrac{l}{g}}']],
    mcq: [['A pendulum is made four times as long. Its period becomes:', ['Half', 'The same', 'Twice as long', 'Four times as long'], 2, '$T$ depends on the square root of length, and $\\sqrt4 = 2$.'],
      ['At the middle of simple harmonic motion:', ['Speed and acceleration are both greatest', 'Speed is greatest and acceleration is zero', 'Speed is zero and acceleration is greatest', 'Both are zero'], 1, 'Displacement is zero there, so acceleration is zero and the body is moving fastest.'],
      ['The mass of a pendulum bob is doubled. Its period:', ['Halves', 'Stays the same', 'Doubles', 'Becomes four times as long'], 1, 'Mass does not appear in $T = 2\\pi\\sqrt{l/g}$.']] },
  thermo: { title: 'First law of thermodynamics', names: ['First law of thermodynamics', 'Thermodynamics'], unit: 'Heat & Thermodynamics', lab: '',
    points: ['Heat given to a gas raises its internal energy, does work, or both.', 'The first law is conservation of energy.'],
    eq: [['First law', '\\Delta Q = \\Delta U + \\Delta W'], ['Work done by a gas', '\\Delta W = P\\,\\Delta V']],
    mcq: [['A gas takes in 500 J of heat and does 200 J of work. Its internal energy changes by:', ['−300 J', '+200 J', '+300 J', '+700 J'], 2, '$\\Delta U = \\Delta Q - \\Delta W = 500 - 200 = 300$ J.'],
      ['In an adiabatic process:', ['Temperature stays constant', 'Pressure stays constant', 'No heat enters or leaves', 'No work is done'], 2, 'Adiabatic means no heat is exchanged with the surroundings.'],
      ['An ideal gas expands at constant temperature. Its internal energy:', ['Rises', 'Falls', 'Stays the same', 'Becomes zero'], 2, 'For an ideal gas, internal energy depends only on temperature.']] },
  heat: { title: 'Transfer of heat', names: ['Rate of heat flow', 'Transfer of heat'], unit: 'Heat & Thermodynamics', lab: '',
    points: ['Heat moves by conduction, convection and radiation.', 'Conduction is faster through a thin, wide slab with a large temperature difference.'],
    eq: [['Rate of conduction', '\\dfrac{Q}{t} = \\dfrac{kA(\\theta_1 - \\theta_2)}{x}']],
    mcq: [['The thickness of a wall is doubled. The rate of heat flow through it becomes:', ['A quarter', 'Half', 'Twice', 'Four times'], 1, 'The rate is inversely proportional to thickness.'],
      ['Heat from the Sun reaches the Earth by:', ['Conduction', 'Convection', 'Radiation', 'All three'], 2, 'Only radiation can cross empty space.'],
      ['Metals conduct heat well mainly because of their:', ['High density', 'Free electrons', 'Shiny surface', 'High melting point'], 1, 'Free electrons carry energy quickly through the metal.']] },
  waves: { title: 'Wave motion', names: ['Wave motion', 'Mechanical waves', 'Waves', 'Superposition', 'Waves in pipes and strings', 'Sound waves'], unit: 'Wave & Optics', lab: 'waves',
    points: ['A wave carries energy without carrying matter along with it.', 'When two waves meet, their displacements add.'],
    eq: [['Wave speed', 'v = f\\lambda'], ['Progressive wave', 'y = A\\sin(\\omega t - kx)']],
    mcq: [['Sound travels at 340 m/s. The wavelength of a 170 Hz note is:', ['0.5 m', '2 m', '170 m', '510 m'], 1, '$\\lambda = v/f = 340/170 = 2$ m.'],
      ['Sound waves in air are:', ['Transverse', 'Longitudinal', 'Electromagnetic', 'Stationary'], 1, 'Air moves back and forth along the direction the sound travels.'],
      ['In a stationary wave, the distance from a node to the next antinode is:', ['λ/4', 'λ/2', 'λ', '2λ'], 0, 'Nodes are $\\lambda/2$ apart, and the antinode is halfway between them.']] },
  circuits: { title: 'DC circuits', names: ['DC circuits', 'Electrical circuits', 'Current electricity', 'Electricity'], unit: 'Electricity & Magnetism', lab: 'ohm',
    points: ['Current is the rate of flow of charge.', 'Resistors in series add up. Resistors in parallel give a smaller total.'],
    eq: [['Ohm’s law', 'V = IR'], ['Resistors in parallel', '\\dfrac{1}{R} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2}'], ['Electric power', 'P = VI']],
    mcq: [['Two 6 Ω resistors are joined in parallel. Their total resistance is:', ['3 Ω', '6 Ω', '12 Ω', '36 Ω'], 0, 'Two equal resistors in parallel give half of one of them.'],
      ['A 12 V battery is connected across a 4 Ω resistor. The current is:', ['0.33 A', '3 A', '8 A', '48 A'], 1, '$I = V/R = 12/4 = 3$ A.'],
      ['Kirchhoff’s junction rule follows from conservation of:', ['Energy', 'Charge', 'Momentum', 'Mass'], 1, 'The charge arriving at a junction each second must also leave it.']] },
  lenses: { title: 'Lenses', names: ['Lenses', 'Refraction through prisms and lenses'], unit: 'Wave & Optics', lab: 'lens',
    points: ['A convex lens can form real or virtual images. It depends on where the object is.', 'A concave lens always gives a virtual, smaller, upright image of a real object.'],
    eq: [['Lens formula', '\\dfrac{1}{f} = \\dfrac{1}{u} + \\dfrac{1}{v}'], ['Power of a lens', 'P = \\dfrac{1}{f}']],
    mcq: [['A convex lens has a focal length of 20 cm. Its power is:', ['+0.05 D', '+0.2 D', '+5 D', '+20 D'], 2, '$P = 1/0.20\\text{ m} = +5$ D.'],
      ['An object is at twice the focal length of a convex lens. The image is:', ['Real and the same size', 'Virtual and larger', 'Real and larger', 'Virtual and smaller'], 0, 'It forms at $2f$ on the other side: real, inverted and the same size.'],
      ['A concave lens forms an image of a real object that is always:', ['Real and inverted', 'Virtual and smaller', 'Virtual and larger', 'Real and smaller'], 1, 'The rays spread out, so the image is virtual, upright and smaller.']] },
  semiconductors: { title: 'Semiconductors and the p-n junction', names: ['Semiconductors', 'Semiconductor devices'], unit: 'Modern Physics', lab: 'diode',
    points: ['Doping adds extra electrons (n-type) or holes (p-type).', 'A p-n junction lets current pass easily in one direction only.'], eq: [],
    mcq: [['The majority carriers in an n-type semiconductor are:', ['Holes', 'Electrons', 'Protons', 'Positive ions'], 1, 'Donor atoms give extra electrons.'],
      ['When a p-n junction is forward biased, its depletion layer:', ['Gets narrower', 'Gets wider', 'Stays the same', 'Moves to the n side'], 0, 'The battery pushes carriers towards the junction, which narrows the layer.'],
      ['When a pure semiconductor is heated, its resistance:', ['Rises', 'Falls', 'Stays the same', 'Becomes infinite'], 1, 'Heating frees more charge carriers, so current flows more easily.']] },
};

/* Chapters each existing Class 12 note covers. */
export const EXISTING_NOTE_TOPICS = {
  'electrons-and-photons': ['Electrons', 'Photons', 'Quantum physics'],
  'bohr-atom-and-spectral-series': ['Quantization of energy', 'Atomic physics'],
  'x-rays-and-braggs-law': ['Photons'],
  'nuclear-physics-and-radioactivity': ['Radioactivity and nuclear reaction', 'Nuclear physics'],
  'semiconductors-and-rectifiers': ['Semiconductor devices', 'Semiconductors'],
  'wave-optics-interference': ['Interference', 'Physical optics', 'Superposition'],
  'thermodynamics-carnot-engine': ['Second law of thermodynamics', 'Thermodynamics'],
};

/* Mock tests in each exam's format. mcq: [q, options, correct]; written: [[part, marks], ...] */
export const PAPERS = {
  'neb-11': { course: 'neb-11', title: 'Grade 11 Physics mock test', minutes: 180, sections: [
    { name: 'Group A', sub: 'Multiple choice, 11 × 1 = 11', type: 'mcq', each: 1, q: [
      ['The dimensions of force are:', ['[MLT⁻¹]', '[MLT⁻²]', '[ML²T⁻²]', '[ML⁻¹T⁻²]'], 1], ['Two equal vectors have a resultant equal in size to each of them. The angle between them is:', ['60°', '90°', '120°', '180°'], 2],
      ['At the top of its path, a projectile’s velocity is:', ['Zero', 'Horizontal', 'Vertical', 'Equal to its launch velocity'], 1], ['A net force of 10 N acts on a 2 kg body. Its acceleration is:', ['0.2 m/s²', '5 m/s²', '12 m/s²', '20 m/s²'], 1],
      ['A body’s speed doubles. Its kinetic energy becomes:', ['The same', 'Twice as large', 'Four times as large', 'Eight times as large'], 2], ['At a height equal to the Earth’s radius, the acceleration due to gravity is:', ['g/4', 'g/2', 'g', '2g'], 0],
      ['The thickness of a slab is doubled. The rate of heat flow becomes:', ['A quarter', 'Half', 'Twice', 'Four times'], 1], ['The power of a convex lens of focal length 20 cm is:', ['+0.05 D', '+0.2 D', '+5 D', '+20 D'], 2],
      ['The critical angle for a medium of refractive index 2, in air, is:', ['30°', '45°', '60°', '90°'], 0], ['Two 6 Ω resistors in parallel have a total resistance of:', ['3 Ω', '6 Ω', '12 Ω', '36 Ω'], 0],
      ['The energy released in nuclear fusion comes from:', ['Chemical bonds', 'Loss of mass', 'Electron jumps', 'Friction'], 1]] },
    { name: 'Group B', sub: 'Short answer, 8 × 5 = 40', type: 'written', each: 5, q: [
      [['State the triangle law of vector addition.', 1], ['Forces of 5 N and 12 N act at right angles. Find the size and direction of the resultant.', 2], ['Can the resultant of two vectors be smaller than either one? Explain.', 2]],
      [['Define a projectile.', 1], ['Show that the path of a projectile fired at an angle to the horizontal is a parabola.', 4]],
      [['State the principle of conservation of linear momentum.', 1], ['A 20 g bullet at 400 m/s hits a 1.98 kg block at rest on a smooth table and stays inside it. Find their common velocity.', 2], ['What fraction of the kinetic energy is lost?', 2]],
      [['State Newton’s law of gravitation.', 1], ['Derive an expression for the variation of g with height.', 2], ['At what height is g one quarter of its value at the surface? Take the Earth’s radius as 6400 km.', 2]],
      [['Define thermal conductivity.', 1], ['A 2 m² window is 4 mm thick, with surfaces at 20 °C and 10 °C. Find the rate of heat loss if k = 0.8 W/m K.', 2], ['Why are two thin panes with air between them better than one thick pane?', 2]],
      [['Define the power of a lens.', 1], ['An object is 30 cm from a convex lens of focal length 20 cm. Find the position and magnification of the image.', 4]],
      [['State Coulomb’s law.', 1], ['Find the force between charges of 2 μC and 3 μC that are 30 cm apart in air.', 2], ['What happens to the force if the gap is filled with a medium of relative permittivity 2?', 2]],
      [['What is meant by mass defect?', 1], ['Define binding energy per nucleon and sketch how it changes with mass number.', 2], ['Use your sketch to explain why fission releases energy.', 2]]] },
    { name: 'Group C', sub: 'Long answer, 3 × 8 = 24', type: 'written', each: 8, q: [
      [['State the work-energy theorem and prove it for a constant force.', 3], ['Show that the total mechanical energy of a freely falling body is conserved.', 3], ['A 2 kg body falls from 20 m. Find its speed just before it lands. Take g = 10 m/s².', 2]],
      [['Derive the lens maker’s formula, with a ray diagram.', 5], ['A thin lens of refractive index 1.5 has surfaces of radius 20 cm, both convex. Find its focal length.', 3]],
      [['Derive an expression for the capacitance of a parallel plate capacitor.', 3], ['Find the total capacitance when three capacitors are joined in series.', 3], ['Two capacitors of 3 μF and 6 μF are in series across 12 V. Find the charge on each.', 2]]] }] },
  'neb-12': { course: 'neb-12', title: 'Grade 12 Physics mock test', minutes: 180, sections: [
    { name: 'Group A', sub: 'Multiple choice, 11 × 1 = 11', type: 'mcq', each: 1, q: [
      ['The rotational equivalent of mass is:', ['Torque', 'Moment of inertia', 'Angular momentum', 'Angular velocity'], 1], ['A pendulum is made four times as long. Its period becomes:', ['Half', 'The same', 'Twice as long', 'Four times as long'], 2],
      ['The upthrust on a floating body equals:', ['Its volume', 'Its own weight', 'Half its weight', 'Zero'], 1], ['A gas takes in 500 J of heat and does 200 J of work. Its internal energy changes by:', ['−300 J', '+200 J', '+300 J', '+700 J'], 2],
      ['The distance from a node to the next antinode is:', ['λ/4', 'λ/2', 'λ', '2λ'], 0], ['The fundamental frequency of a closed pipe of length l is:', ['v/l', 'v/2l', 'v/4l', '4v/l'], 2],
      ['Interference of light shows that light behaves as:', ['A particle', 'A wave', 'A solid', 'An electric charge'], 1], ['A charge moves parallel to a magnetic field. The magnetic force on it is:', ['Greatest', 'Zero', 'Equal to qE', 'Equal to qvB'], 1],
      ['The peak of an AC supply of rms value 220 V is about:', ['156 V', '220 V', '311 V', '440 V'], 2], ['In the photoelectric effect, brighter light of the same frequency gives:', ['Faster electrons', 'More electrons', 'A larger work function', 'No change'], 1],
      ['The majority carriers in an n-type semiconductor are:', ['Holes', 'Electrons', 'Protons', 'Positive ions'], 1]] },
    { name: 'Group B', sub: 'Short answer, 8 × 5 = 40', type: 'written', each: 5, q: [
      [['Define torque.', 1], ['Derive the relation between torque and moment of inertia.', 2], ['A torque of 10 N m acts on a wheel of moment of inertia 2 kg m² at rest. Find its angular velocity after 3 s.', 2]],
      [['Define simple harmonic motion.', 1], ['Show that a simple pendulum moves with simple harmonic motion for small swings.', 3], ['Find the length of a pendulum with a period of 2 s. Take g = 9.8 m/s².', 1]],
      [['State Archimedes’ principle.', 1], ['Ice of density 900 kg/m³ floats in water of density 1000 kg/m³. What fraction is under water?', 2], ['What happens to the water level in a glass when floating ice melts? Explain.', 2]],
      [['State the first law of thermodynamics.', 1], ['Show that Cp − Cv = R for one mole of an ideal gas.', 4]],
      [['What is a stationary wave?', 1], ['Show that a closed pipe gives only odd harmonics.', 2], ['Find the fundamental frequency of a 25 cm closed pipe. Take the speed of sound as 340 m/s.', 2]],
      [['State Biot and Savart’s law.', 1], ['Use it to find the magnetic field at the centre of a circular coil.', 2], ['A coil of 100 turns and radius 10 cm carries 2 A. Find the field at its centre.', 2]],
      [['What is the work function of a metal?', 1], ['Write Einstein’s photoelectric equation and explain each term.', 2], ['The work function of a metal is 2 eV. Find its threshold frequency.', 2]],
      [['Explain how a depletion layer forms in a p-n junction.', 2], ['Draw the forward and reverse characteristics of a junction diode.', 2], ['What is rectification?', 1]]] },
    { name: 'Group C', sub: 'Long answer, 3 × 8 = 24', type: 'written', each: 8, q: [
      [['Describe Young’s double slit experiment and derive the fringe width.', 5], ['Slits 0.5 mm apart are lit by light of wavelength 600 nm. Find the fringe width on a screen 1 m away.', 3]],
      [['Derive the impedance of a series LCR circuit using a phasor diagram.', 5], ['What is resonance, and what is the impedance at resonance?', 3]],
      [['State Bohr’s postulates.', 3], ['Derive the energy of an electron in the nth orbit of hydrogen.', 5]]] }] },
  'cie-p1': { course: 'a-level', title: 'AS Physics 9702, Paper 1 style', minutes: 19, description: 'A short sample: 10 questions in 19 minutes, the same pace as the real paper’s 40 questions in 75 minutes.', sections: [
    { name: 'Multiple choice', sub: '10 questions, 1 mark each', type: 'mcq', each: 1, q: [
      ['Which is an SI base unit?', ['newton', 'joule', 'ampere', 'volt'], 2], ['A car speeds up steadily from rest to 12 m/s in 4 s, then keeps that speed for 4 s. How far does it travel?', ['48 m', '72 m', '84 m', '96 m'], 1],
      ['A 0.50 kg ball hits a wall at 6.0 m/s and rebounds straight back at 4.0 m/s. What is the size of its change in momentum?', ['1.0 N s', '2.0 N s', '3.0 N s', '5.0 N s'], 3], ['Water has a density of 1000 kg/m³. What is the pressure due to 5.0 m of water? Take g = 9.81 m/s².', ['4.9 kPa', '49 kPa', '490 kPa', '4.9 MPa'], 1],
      ['A motor lifts a 20 kg load 5.0 m in 10 s. What is its useful power? Take g = 9.81 m/s².', ['10 W', '98 W', '980 W', '9.8 kW'], 1], ['A wire stretches 2.0 mm under 40 N, obeying Hooke’s law. What is the elastic potential energy stored?', ['0.040 J', '0.080 J', '40 J', '80 J'], 0],
      ['A wave has a frequency of 50 Hz and a speed of 300 m/s. What is its wavelength?', ['0.17 m', '6.0 m', '250 m', '15 000 m'], 1], ['The distance between neighbouring nodes in a stationary wave is 0.30 m. What is the wavelength?', ['0.15 m', '0.30 m', '0.60 m', '1.2 m'], 2],
      ['A cell of e.m.f. 1.5 V and internal resistance 0.50 Ω is connected to a 2.5 Ω resistor. What is the current?', ['0.50 A', '0.60 A', '3.0 A', '4.5 A'], 0], ['What is the quark composition of a proton?', ['up, up, up', 'up, up, down', 'up, down, down', 'down, down, down'], 1]] }] },
  'ctevt-1': { course: 'ctevt', title: 'Engineering Physics I mock test', minutes: 180, sections: [
    { name: 'Group A', sub: 'Attempt any 4, 4 × 6 = 24', type: 'written', each: 6, pick: 4, q: [
      [['State Newton’s laws of motion and prove the principle of conservation of linear momentum.', 6]], [['What is simple harmonic motion? Show that a simple pendulum moves with it, and find its time period.', 6]], [['Derive the orbital velocity and time period of a satellite.', 6]],
      [['Show that Cp − Cv = R for one mole of an ideal gas. Why is Cp greater than Cv?', 6]], [['Derive the lens maker’s formula.', 6]], [['Describe the hysteresis of a magnetic material, with a diagram.', 6]]] },
    { name: 'Group B', sub: 'Attempt any 4, 4 × 3 = 12', type: 'written', each: 3, pick: 4, q: [
      [['Check that v² = u² + 2as is dimensionally correct.', 3]], [['Why is a curved road banked?', 3]], [['Distinguish between conduction and convection.', 3]], [['Define dew point and relative humidity.', 3]], [['What are the conditions for total internal reflection?', 3]], [['Define the angle of dip and the angle of declination.', 3]]] },
    { name: 'Group C', sub: 'Numericals. Attempt any 4, 4 × 6 = 24', type: 'written', each: 6, pick: 4, q: [
      [['A ball is kicked at 20 m/s at 30° to the ground. Find its time of flight, greatest height and range. Take g = 10 m/s².', 6]], [['A 1000 kg car rounds a flat bend of radius 50 m at 10 m/s. Find the friction force needed and the smallest coefficient of friction. Take g = 10 m/s².', 6]],
      [['A 2 m² window is 4 mm thick, with surfaces at 20 °C and 10 °C. Find the heat lost in one hour if k = 0.8 W/m K.', 6]], [['How much heat turns 100 g of ice at 0 °C into water at 20 °C? Take the latent heat as 336 000 J/kg and the specific heat of water as 4200 J/kg K.', 6]],
      [['An object is 30 cm from a convex lens of focal length 20 cm. Find the position, nature and magnification of the image.', 6]], [['A flywheel of moment of inertia 5 kg m² speeds up from rest to 20 rad/s in 4 s. Find the torque and its final kinetic energy.', 6]],
      [['A gas fills 2 litres at 27 °C. Find its volume at 127 °C if the pressure does not change.', 6]], [['A prism has an angle of 60° and a minimum deviation of 30°. Find its refractive index.', 6]]] }] },
  'ctevt-2': { course: 'ctevt', title: 'Engineering Physics II mock test', minutes: 180, sections: [
    { name: 'Group A', sub: 'Attempt any 4, 4 × 6 = 24', type: 'written', each: 6, pick: 4, q: [
      [['Define electric potential and derive it for a point charge.', 6]], [['What is a Wheatstone bridge? Find its balance condition using Kirchhoff’s laws.', 6]], [['Derive the magnetic field along the axis of a circular coil.', 6]], [['Explain Laplace’s correction to Newton’s formula for the speed of sound.', 6]], [['State Bohr’s postulates and derive the radius of the nth orbit.', 6]], [['Explain how a full wave rectifier works, with a circuit diagram.', 6]]] },
    { name: 'Group B', sub: 'Attempt any 4, 4 × 3 = 12', type: 'written', each: 3, pick: 4, q: [
      [['State Coulomb’s law and define one coulomb.', 3]], [['Define the rms value of an alternating current.', 3]], [['Distinguish between progressive and stationary waves.', 3]], [['What is surface tension? Give one everyday example.', 3]], [['State Hooke’s law and define Young’s modulus.', 3]], [['Distinguish between nuclear fission and fusion.', 3]]] },
    { name: 'Group C', sub: 'Numericals. Attempt any 4, 4 × 6 = 24', type: 'written', each: 6, pick: 4, q: [
      [['Find the force between charges of 2 μC and 3 μC that are 30 cm apart in air.', 6]], [['Capacitors of 3 μF and 6 μF are in series across 12 V. Find the charge on each and the voltage across each.', 6]], [['A cell of e.m.f. 1.5 V and internal resistance 0.5 Ω drives a 2.5 Ω resistor. Find the current and the terminal voltage.', 6]],
      [['A coil of 100 turns and radius 10 cm carries 2 A. Find the magnetic field at its centre.', 6]], [['A steel wire 2 m long and 1 mm² in area is stretched by 100 N. Find its extension. Take Young’s modulus as 2 × 10¹¹ N/m².', 6]], [['A 25 cm closed pipe is sounded where sound travels at 340 m/s. Find its first two frequencies.', 6]],
      [['Slits 0.5 mm apart are lit by 600 nm light. Find the fringe width 1 m away.', 6]], [['A radioactive sample has a half-life of 5 days. What fraction is left after 20 days?', 6]]] }] },
};

export const OLD_IS_GOLD = [
  { key: 'neb11-momentum', course: 'neb-11', year: 'Sample', label: 'Momentum', marks: 5, note: 'dynamics',
    q: 'A 20 g bullet moving at 400 m/s hits a 1.98 kg block at rest on a smooth table and stays inside it. Find their common velocity, and the fraction of kinetic energy lost.',
    steps: [['Use conservation of momentum', 'No outside force acts along the smooth table, so momentum is the same before and after.', 'm_1u_1 = (m_1 + m_2)\\,v'], ['Put in the values', 'Change 20 g to 0.02 kg first.', '0.02 \\times 400 = 2 \\times v \\;\\Rightarrow\\; v = 4\\ \\text{m/s}'], ['Compare the kinetic energies', 'Before: 1600 J. After: 16 J.', '\\dfrac{1600 - 16}{1600} = 0.99']],
    answer: '4 m/s, and 99% of the kinetic energy is lost.' },
  { key: 'neb12-organ-pipe', course: 'neb-12', year: 'Sample', label: 'Organ pipe', marks: 3, note: 'waves',
    q: 'A pipe closed at one end is 25 cm long. Find the frequency of its fundamental note and its first overtone. Take the speed of sound as 340 m/s and ignore the end correction.',
    steps: [['Find the wavelength', 'A closed pipe holds a quarter of a wave at its lowest note.', '\\lambda = 4l = 4 \\times 0.25 = 1\\ \\text{m}'], ['Find the fundamental', 'Use $v = f\\lambda$.', 'f = \\dfrac{340}{1} = 340\\ \\text{Hz}'], ['Find the first overtone', 'A closed pipe gives only odd multiples, so the next note is three times the first.', '3 \\times 340 = 1020\\ \\text{Hz}']],
    answer: '340 Hz and 1020 Hz.' },
  { key: 'ctevt-conduction', course: 'ctevt', year: 'Sample', label: 'Heat conduction', marks: 6, note: 'heat',
    q: 'A glass window is 2 m² in area and 4 mm thick. The inside surface is at 20 °C and the outside surface is at 10 °C. Find the heat lost each second. Take k = 0.8 W/m K.',
    steps: [['Choose the formula', 'Heat passes through the glass by conduction.', '\\dfrac{Q}{t} = \\dfrac{kA(\\theta_1 - \\theta_2)}{x}'], ['Put in the values', 'Change 4 mm to 0.004 m.', '\\dfrac{Q}{t} = \\dfrac{0.8 \\times 2 \\times 10}{0.004}'], ['Work it out', 'The answer is in joules per second, or watts.', '\\dfrac{Q}{t} = 4000\\ \\text{W}']],
    answer: '4000 J every second.' },
];

/* [day (0 = Sunday), start, course, topic] — Nepal time */
export const TIMETABLE = [
  [0, '06:30', 'neb-11', 'Vectors'], [1, '06:30', 'neb-12', 'Wave motion'], [2, '06:30', 'neb-11', 'Kinematics'],
  [3, '06:30', 'neb-12', 'Wave motion'], [4, '06:30', 'neb-11', 'Kinematics'], [5, '06:30', 'neb-12', 'Doubt class'],
  [0, '17:00', 'ctevt', 'Transfer of heat'], [2, '17:00', 'a-level', 'Dynamics'], [3, '17:00', 'ctevt', 'Transfer of heat'], [4, '17:00', 'a-level', 'Dynamics'],
  [1, '19:00', 'technical', 'Electrical circuits'], [2, '19:00', 'a-level', 'Paper 4 practice'], [3, '19:00', 'technical', 'Electrical circuits'], [5, '19:00', 'neb-11', 'MCQ practice'],
];

export const POSTS = [
  { slug: 'best-launch-angle', title: 'Why 45° isn’t always the best angle', excerpt: 'Throw from a height and the rule you memorised stops working. Here’s what changes.', published_at: '2026-12-01T06:00:00Z',
    body: 'You’ve learned that a ball goes furthest when you launch it at 45°. That’s true only when it lands at the height it left from.\n\n## Start higher and the ball stays in the air longer anyway\n\nWhen you throw from shoulder height or a rooftop, the extra drop gives the ball more time. You no longer need to throw as steeply, so a flatter launch with more horizontal speed wins.\n\n$$\\tan^2\\theta = \\frac{u^2}{u^2 + 2gh}$$\n\nAt 10 m/s from a height of 2 m, the best angle is about 40°. Try it with your own numbers in the [projectile experiment](/lab/projectile).' },
  { slug: 'full-mark-derivations', title: 'How to write a derivation that earns full marks', excerpt: 'Examiners give marks for steps. Show them in the right order.', published_at: '2026-12-05T06:00:00Z',
    body: 'A derivation is marked step by step, so a correct last line on its own earns very little.\n\n## Start with a labelled diagram\n\nDraw it large and mark every symbol you are going to use. If a symbol appears in your working, it should be on the diagram or defined in a sentence.\n\n## Say which law you are using\n\nWrite its name before the first equation. One short line is enough.\n\n## Finish with what the result means\n\nUnderline the final equation, then say in a few words what it depends on.' },
  { slug: 'pressure-cooker-in-the-hills', title: 'Why a pressure cooker matters more in the hills', excerpt: 'Water boils before it reaches 100 °C up there, and your dal notices.', published_at: '2026-12-10T06:00:00Z',
    body: 'Water boils when its vapour pressure equals the air pressure around it. The higher you live, the lower the air pressure, so water boils at a lower temperature.\n\n## Cooler boiling water cooks slowly\n\nOnce water is boiling in an open pot, more flame does not make it hotter. It only boils away faster.\n\n## What the cooker changes\n\nThe sealed lid traps steam, the pressure rises, and the boiling point rises with it. The food sits in much hotter water and cooks sooner.' },
];

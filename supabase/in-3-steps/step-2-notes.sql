-- STEP 2 of 3: chapter notes. Run after step 1. Safe to run more than once.

-- Starter content. Run AFTER schema.sql (SQL Editor -> paste -> Run).
-- Safe to run more than once: nothing you added or edited is overwritten.

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('electrons-and-photons','Electrons and Photons: Millikan & Photoelectric Effect','इलेक्ट्रोन र फोटोन: मिलिकन तथा प्रकाश-विद्युतीय असर',12,'Modern Physics','Comprehensive notes covering Millikan''s oil drop experiment (determination of electronic charge), and Einstein''s photoelectric equation with experimental verification.','## Key points

- Millikan''s experiment proves charge quantization: q = ne, where e = 1.602 × 10⁻¹⁹ C
- Work function (φ) is the minimum energy required to eject an electron from a metal surface
- Stopping potential (V₀) depends strictly on frequency of incident radiation, NOT intensity
- Einstein''s Photoelectric Equation: hν = φ + ½mv_max² = hν₀ + eV₀
- Threshold frequency (ν₀) is the minimum frequency below which no photoemission occurs

## Derivation: Millikan''s Oil Drop Experiment: Determination of Electronic Charge (q)

**Step 1: Motion of Oil Drop Under Gravity Alone (Downward)**

$$
F_g - F_u = F_v \implies \frac{4}{3}\pi r^3(\rho - \sigma)g = 6\pi\eta r v_1
$$

When no electric field is applied, the oil drop falls under gravity and reaches terminal velocity v₁. Weight minus buoyant force equals viscous drag according to Stokes'' Law.

**Step 2: Expression for Radius of the Drop**

$$
r = \sqrt{\frac{9\eta v_1}{2(\rho - \sigma)g}}
$$

Solving for r gives the droplet radius purely in terms of measurable terminal speed v₁ and known fluid constants.

**Step 3: Motion Under Opposing Electric Field (Upward)**

$$
F_e - (F_g - F_u) = 6\pi\eta r v_2 \implies qE - 6\pi\eta r v_1 = 6\pi\eta r v_2
$$

For a negatively charged droplet, a downward electric field of magnitude E = V/d produces an upward force of magnitude |q|E, so the droplet rises with terminal velocity v₂. Upward electrical force balances effective weight and downward viscous drag.

**Step 4: Final Charge Formula & Quantization**

$$
q = \frac{6\pi\eta r(v_1 + v_2)d}{V} = n e
$$

Substituting r yields the charge q. Repeating for hundreds of drops demonstrated that q is always an integral multiple of fundamental charge e = 1.6 × 10⁻¹⁹ C.

## Derivation: Einstein''s Photoelectric Equation and Stopping Potential

**Step 1: Photon Energy Absorption**

$$
E = h\nu
$$

According to Planck''s quantum theory, light interacts as discrete packets called photons, each carrying energy hν.

**Step 2: Conservation of Energy at Surface**

$$
h\nu = \phi + K_{max}
$$

A single photon gives all its energy to one conduction electron. Part of it overcomes the surface potential barrier (work function φ), and the remainder appears as kinetic energy.

**Step 3: Threshold Condition & Stopping Potential**

$$
h\nu = h\nu_0 + eV_0 \implies V_0 = \left(\frac{h}{e}\right)\nu - \left(\frac{\phi}{e}\right)
$$

Stopping potential V₀ is the retarding voltage that reduces photocurrent to zero. The graph of V₀ versus ν is a straight line with slope (h/e) and intercept -(φ/e).

## Practice these exam-style questions

- **[8 marks]** Describe Millikan’s oil drop experiment to determine the charge of an electron with necessary theoretical deductions.
- **[4 marks]** State Einstein’s photoelectric equation. Explain the characteristics of photoelectric effect on its basis.
- **[4 marks]** Show that stopping potential depends on the frequency of incident radiation but is independent of intensity.

> **Teacher''s tip:** Always draw the free-body diagram showing viscous force (6πηrv), buoyant force, and weight in Millikan’s derivation. State the assumptions for Stokes’ law and terminal motion.','[{"name":"Einstein''s Photoelectric Equation","latex":"E = h\\nu = \\phi + K_{max} = h\\nu_0 + eV_0","explanation":"Energy of incident photon equals work function plus maximum kinetic energy of ejected electron."},{"name":"Millikan''s Droplet Radius (Under Gravity)","latex":"r = \\sqrt{\\frac{9\\eta v_1}{2(\\rho - \\sigma)g}}","explanation":"Radius of oil drop where η is air viscosity, v₁ is terminal velocity under gravity, ρ is oil density, and σ is air density."},{"name":"Charge on Oil Drop","latex":"q = \\frac{6\\pi\\eta r(v_1 + v_2)}{E} = \\frac{6\\pi\\eta r(v_1 + v_2)d}{V}","explanation":"Magnitude |q| of the droplet charge, using downward terminal speed v₁ and upward terminal speed v₂."},{"name":"De Broglie Wavelength of Electron","latex":"\\lambda = \\frac{h}{p} = \\frac{h}{\\sqrt{2m_e eV}} = \\frac{1.227}{\\sqrt{V}}\\text{ nm}","explanation":"Matter wavelength for an electron accelerated through potential difference V."}]'::jsonb,null,'published',1,'neb-12',array['Electrons','Photons','Quantum physics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Electrons','Photons','Quantum physics']::text[] where slug = 'electrons-and-photons' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('bohr-atom-and-spectral-series','Quantization of Energy: Bohr Atom & Spectral Series','उर्जाको क्वान्टाइजेसन: बोहरको आणविक नमुना र हाइड्रोजन स्पेक्ट्रम',12,'Modern Physics','Detailed theoretical breakdown of Bohr''s postulates for hydrogen atom, mathematical derivation of radius of n-th stationary orbit, total energy, Rydberg constant, and hydrogen spectral series.','## Key points

- Bohr''s 1st Postulate: Electrons occupy stationary orbits without continuously radiating energy; Coulomb attraction supplies centripetal force
- Bohr''s 2nd Postulate: Angular momentum is quantized: L = mvr = nh / (2π)
- Bohr''s 3rd Postulate: Photon energy in a transition: hν = |E_i - E_f|; emission for E_i > E_f and absorption for E_f > E_i
- Radius of n-th orbit: r_n ∝ n² (for n=1, r₁ = 0.529 Å, Bohr radius)
- Total energy: E_n = -13.6 / n² eV (negative sign indicates bound state)
- Spectral lines: Lyman (UV), Balmer (visible lines and a near-UV series limit), Paschen, Brackett, Pfund (Infrared)

## Derivation: Derivation of Radius and Total Energy of Electron in Hydrogen Atom

**Step 1: Centripetal & Coulomb Force Equilibrium**

$$
\frac{m v^2}{r} = \frac{1}{4\pi\varepsilon_0} \frac{e^2}{r^2} \implies m v^2 r = \frac{e^2}{4\pi\varepsilon_0}
$$

The electrostatic Coulomb force between the positively charged nucleus (+e) and the electron (-e) supplies the necessary centripetal force.

**Step 2: Quantization of Angular Momentum**

$$
L = m v r = \frac{n h}{2\pi} \implies v = \frac{n h}{2\pi m r}
$$

According to Bohr''s second postulate, an electron can only revolve in non-radiating orbits where orbital angular momentum is an integral multiple of h/(2π).

**Step 3: Solving for Radius r_n**

$$
m \left(\frac{n h}{2\pi m r}\right)^2 r = \frac{e^2}{4\pi\varepsilon_0} \implies r_n = \frac{\varepsilon_0 n^2 h^2}{\pi m e^2}
$$

Eliminating velocity v yields the orbit radius formula. For n = 1, r₁ = 0.529 × 10⁻¹⁰ m.

**Step 4: Kinetic, Potential, and Total Energy**

$$
E = K + U = \frac{1}{2}m v^2 - \frac{e^2}{4\pi\varepsilon_0 r} = -\frac{1}{2} \frac{e^2}{4\pi\varepsilon_0 r} = -\frac{m e^4}{8\varepsilon_0^2 n^2 h^2}
$$

Potential energy is negative twice the kinetic energy. Total energy is negative, proving the electron is electrostatically bound to the nucleus.

## Practice these exam-style questions

- **[8 marks]** State Bohr’s postulates for hydrogen atom. Deduce an expression for the radius of the n-th stationary orbit.
- **[4 marks]** Derive the Rydberg formula for hydrogen spectrum. In which region of electromagnetic spectrum does the Balmer series lie?
- **[4 marks]** Calculate the shortest and longest wavelengths of Lyman series of hydrogen atom (R = 1.097 × 10⁷ m⁻¹).

> **Teacher''s tip:** Balmer transitions end at n = 2. Its familiar first lines are visible, but the series converges in the near ultraviolet. Lyman is ultraviolet; Paschen, Brackett and Pfund are infrared.','[{"name":"Radius of n-th Stationary Orbit","latex":"r_n = \\frac{\\varepsilon_0 n^2 h^2}{\\pi m e^2} = (0.529\\text{ \\AA}) \\cdot n^2","explanation":"Radius of electron orbit in hydrogen atom as a function of principal quantum number n."},{"name":"Orbital Speed of Electron","latex":"v_n = \\frac{e^2}{2\\varepsilon_0 n h} = \\frac{c}{137 n}","explanation":"Speed of electron in n-th orbit inversely proportional to n."},{"name":"Total Energy of Electron in n-th Orbit","latex":"E_n = -\\frac{m e^4}{8\\varepsilon_0^2 n^2 h^2} = -\\frac{13.6}{n^2}\\text{ eV}","explanation":"Sum of kinetic energy (+13.6/n²) and potential energy (-27.2/n²)."},{"name":"Rydberg Formula for Wave Number","latex":"\\bar{\\nu} = \\frac{1}{\\lambda} = R_H \\left( \\frac{1}{n_1^2} - \\frac{1}{n_2^2} \\right)","explanation":"Rydberg constant R_H = 1.097 × 10⁷ m⁻¹."}]'::jsonb,null,'published',2,'neb-12',array['Quantization of energy','Atomic physics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Quantization of energy','Atomic physics']::text[] where slug = 'bohr-atom-and-spectral-series' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('x-rays-and-braggs-law','X-Rays: Production, Spectra & Bragg’s Law','एक्स-रे: उत्पादन, स्पेक्ट्रम र ब्रागको नियम',12,'Modern Physics','Coolidge tube production of X-rays, continuous X-ray spectrum (Bremsstrahlung) and Duane-Hunt law, characteristic X-ray lines (Kα, Kβ), Moseley''s law, and Bragg''s law of crystal diffraction.','## Key points

- X-rays are high-energy electromagnetic waves (λ ≈ 0.01 nm to 10 nm)
- Produced when high-speed cathode electrons strike a heavy target with high melting point (Tungsten/Molybdenum)
- Continuous X-rays result from deceleration (Bremsstrahlung) of incident electrons
- Cutoff wavelength λ_min = hc / (eV) = 12400 / V Å
- Characteristic X-rays result from electronic transitions filling inner-shell vacancies (K, L, M)
- Bragg''s Law: 2d sin θ = nλ (condition for constructive diffraction interference)

## Derivation: Derivation of Bragg''s Law of X-Ray Diffraction

**Step 1: Incident Wave Geometry on Parallel Lattice Planes**

$$
\text{Glancing angle } \theta \text{ between incident beam and lattice plane}
$$

Consider monochromatic X-rays of wavelength λ incident at glancing angle θ on parallel atomic planes separated by interplanar distance d.

**Step 2: Path Difference Determination**

$$
\Delta x = AB + BC = d \sin\theta + d \sin\theta = 2d \sin\theta
$$

Drawing perpendiculars from the incident and scattered ray fronts onto the second plane reveals the lower ray travels an extra distance equal to 2d sin θ.

**Step 3: Constructive Interference Condition**

$$
2d \sin\theta = n\lambda \quad (n = 1, 2, 3, \dots)
$$

For constructive interference (maximum intensity of diffracted beam), the path difference must be an integral multiple of the wavelength.

## Practice these exam-style questions

- **[4 marks]** Derive Bragg’s law of X-ray diffraction. Why are ordinary optical gratings unsuitable for X-ray diffraction?
- **[4 marks]** Differentiate between continuous and characteristic X-rays. What is the effect of increasing tube voltage on λ_min?

> **Teacher''s tip:** Crucial distinction: The angle θ in Bragg’s law is the GLANCING angle with the crystal surface, NOT the angle with the normal as in Snell’s law.','[{"name":"Duane-Hunt Cutoff Wavelength","latex":"\\lambda_{min} = \\frac{hc}{eV} = \\frac{12400}{V}\\text{ \\AA}","explanation":"Shortest wavelength possible when an electron converts 100% of kinetic energy into a single photon."},{"name":"Bragg''s Diffraction Law","latex":"2d \\sin\\theta = n\\lambda","explanation":"Path difference between reflected X-ray waves from adjacent crystal planes separated by distance d."},{"name":"Moseley''s Law","latex":"\\sqrt{\\nu} = a(Z - b)","explanation":"Linear relation between square root of frequency of characteristic line and atomic number Z."}]'::jsonb,null,'published',3,'neb-12',array['Photons']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Photons']::text[] where slug = 'x-rays-and-braggs-law' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('nuclear-physics-and-radioactivity','Nuclear Physics: Radioactivity & Mass Defect','पारमाणविक भौतिकी: रेडियोधर्मीयता र पिण्ड क्षय',12,'Modern Physics','Nucleus composition, nuclear density, mass defect and binding energy per nucleon curve, Rutherford-Soddy Radioactive Decay Law, half-life, mean life, and decay constant derivation.','## Key points

- Nuclear density is independent of mass number A (ρ_nucleus ≈ 2.3 × 10¹⁷ kg/m³)
- Mass defect: Δm = [Z·m_p + (A - Z)·m_n] - M_nucleus
- Binding Energy: BE = Δm · c² = Δm (in amu) × 931.5 MeV
- The BE/A curve peaks in the iron–nickel region (about 8.8 MeV per nucleon); nickel-62 has the highest binding energy per nucleon
- Radioactive Decay Law: N(t) = N₀ e^(-λt)
- Half-life relation: T_½ = ln(2) / λ = 0.693 / λ
- Mean life relation: τ = 1 / λ = 1.44 T_½

## Derivation: Derivation of Radioactive Decay Law (N = N₀ e^(-λt))

**Step 1: Rate of Disintegration Law**

$$
-\frac{dN}{dt} \propto N \implies \frac{dN}{dt} = -\lambda N
$$

The rate of decay of radioactive nuclei at any instant is directly proportional to the number of radioactive nuclei present at that instant. The negative sign denotes that N decreases as time increases.

**Step 2: Separation of Variables and Integration**

$$
\frac{dN}{N} = -\lambda dt \implies \int_{N_0}^{N} \frac{dN}{N} = -\lambda \int_{0}^{t} dt
$$

Integrate from initial time t = 0 (where N = N₀) to time t (where N nuclei remain undecayed).

**Step 3: Evaluating Definite Integrals**

$$
[\ln N]_{N_0}^N = -\lambda t \implies \ln\left(\frac{N}{N_0}\right) = -\lambda t
$$

Taking natural logarithm on left side.

**Step 4: Exponential Form & Half-Life**

$$
N = N_0 e^{-\lambda t}; \quad \text{When } t = T_{1/2}, \frac{N_0}{2} = N_0 e^{-\lambda T_{1/2}} \implies T_{1/2} = \frac{0.693}{\lambda}
$$

Yields the celebrated exponential decay law and connects half-life directly with the decay constant.

## Practice these exam-style questions

- **[8 marks]** State the laws of radioactive decay and deduce the relation N = N₀ e^(-λt). Hence show that half-life T_½ = 0.693/λ.
- **[8 marks]** Define mass defect and binding energy per nucleon. Draw the binding energy curve and explain fission and fusion based on it.

> **Teacher''s tip:** State -dN/dt = λN, define λ, show the integration limits and then substitute N = N₀/2 for the half-life. Marks depend on the question and its official scheme.','[{"name":"Mass Defect & Binding Energy","latex":"BE = \\Delta m \\cdot 931.5\\text{ MeV} = [Z m_p + (A-Z)m_n - M_N] \\cdot 931.5\\text{ MeV}","explanation":"For the 931.5 MeV conversion, every mass in the difference must be expressed in atomic mass units (u); equivalently BE = Δm c². Use nuclear masses with proton/neutron masses."},{"name":"Radioactive Decay Law","latex":"N(t) = N_0 e^{-\\lambda t} \\quad \\text{and} \\quad A(t) = -\\frac{dN}{dt} = \\lambda N","explanation":"Exponential decay of undecayed parent nuclei over time."},{"name":"Half-Life Relation","latex":"T_{1/2} = \\frac{\\ln 2}{\\lambda} = \\frac{0.693}{\\lambda}","explanation":"Time required for half of radioactive nuclei in a sample to disintegrate."}]'::jsonb,null,'published',4,'neb-12',array['Radioactivity and nuclear reaction','Nuclear physics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Radioactivity and nuclear reaction','Nuclear physics']::text[] where slug = 'nuclear-physics-and-radioactivity' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('semiconductors-and-rectifiers','Solid State & Semiconductors: p-n Junction & Rectifiers','अर्धचालक भौतिकी: p-n जङ्क्सन र रेक्टिफायर',12,'Modern Physics','Energy bands in solids (valence, conduction, band gap), intrinsic vs extrinsic semiconductors, p-n junction diode forward and reverse biasing, half-wave and full-wave center-tapped / bridge rectifiers.','## Key points

- Insulators typically have a large band gap; Si ≈ 1.1 eV and Ge ≈ 0.7 eV are common semiconductors. Conductors have partially filled or overlapping bands. There is no universal 3 eV boundary.
- n-type: Doped with pentavalent impurities (P, As, Sb), majority carriers are electrons
- p-type: Doped with trivalent impurities (B, Al, Ga, In), majority carriers are holes
- Depletion region is formed by diffusion of majority carriers across junction creating immobile ions
- Forward Bias: p connected to +ve, n to -ve -> Depletion layer narrows, large current conducts
- Reverse Bias: p connected to -ve, n to +ve -> Depletion layer widens, negligible leakage current
- Full-wave rectifier efficiency: η_max = 81.1% (twice that of half-wave 40.5%)

## Derivation: Full-Wave Rectifier Circuit Operation and Efficiency

**Step 1: Center-Tapped Transformer & Diode Arrangement**

$$
\text{AC voltage } v_i = V_0 \sin(\omega t)
$$

The secondary coil of transformer is center-tapped (ground/zero potential). Two diodes D₁ and D₂ are connected such that during positive half-cycle, terminal A is positive with respect to center tap, making D₁ forward biased and D₂ reverse biased.

**Step 2: Negative Half-Cycle Conduction**

$$
\text{Current through } R_L \text{ flows in the SAME direction in both cycles}
$$

During negative half-cycle, terminal B is positive with respect to center tap. Diode D₂ becomes forward biased and D₁ reverse biased. Current still flows through load resistor R_L from top to bottom.

**Step 3: Mathematical Efficiency Deduction**

$$
\eta = \frac{P_{dc}}{P_{ac}} = \frac{(2I_0/\pi)^2 R_L}{(I_0/\sqrt{2})^2 (r_f + R_L)} = \frac{8}{\pi^2} \approx 81.1\% \quad (\text{when } r_f \ll R_L)
$$

Efficiency of full-wave rectifier is approximately 81.1% in the ideal model (8/π²), about twice the half-wave value (4/π² ≈ 40.5%). Real diode and transformer losses reduce it.

## Practice these exam-style questions

- **[8 marks]** Explain the working of a full-wave center-tapped rectifier with circuit diagram and input-output waveforms.
- **[4 marks]** Explain the formation of depletion region and potential barrier in an unbiased p-n junction diode.

> **Teacher''s tip:** Make sure to draw neat input and output waveforms showing all peaks aligned. Follow the mark allocation in the actual question; waveform marks are not fixed across all papers.','[{"name":"Rectifier Efficiency Formula","latex":"\\eta = \\frac{P_{dc}}{P_{ac}} = \\frac{I_{dc}^2 R_L}{I_{rms}^2 (r_f + R_L)}","explanation":"Ratio of DC output power across load to AC input power supplied."},{"name":"Full-Wave DC Current & Voltage","latex":"I_{dc} = \\frac{2 I_0}{\\pi} \\approx 0.637 I_0, \\quad V_{dc} = \\frac{2 V_0}{\\pi}","explanation":"Average output current across load resistor in full wave rectification."},{"name":"Ripple Factor","latex":"r = \\sqrt{\\left(\\frac{I_{rms}}{I_{dc}}\\right)^2 - 1} = 0.482 \\text{ (Full Wave)}, \\quad 1.21 \\text{ (Half Wave)}","explanation":"Measure of unwanted AC component remaining in rectified output."}]'::jsonb,null,'published',5,'neb-12',array['Semiconductor devices','Semiconductors']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Semiconductor devices','Semiconductors']::text[] where slug = 'semiconductors-and-rectifiers' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('wave-optics-interference','Wave Optics: Interference & Young’s Double Slit','तरङ्ग प्रकाशिकी: व्यतिकरण र योङको डबल स्लिट',12,'Wave & Optics','Huygens'' wave principle, Young''s double slit experiment, fringe width derivation (β = λD/d), and conditions for sustained interference.','## Key points

- Huygens’ principle: Every point on a wavefront acts as a secondary spherical wavelet source
- Coherent sources have constant phase difference and identical frequency
- Path difference for bright fringe (maxima): Δx = nλ
- Path difference for dark fringe (minima): Δx = (2n - 1)λ / 2
- Fringe width is uniform: β = λD / d

## Derivation: Derivation of Fringe Width (β = λD/d) in Young''s Double Slit Experiment

**Step 1: Geometry of Two Coherent Slits S₁ and S₂**

$$
S_1S_2 = d, \quad \text{Distance to screen } = D
$$

Let two narrow slits S₁ and S₂ be illuminated by monochromatic light of wavelength λ. P is a point on screen at distance y from central axis O.

**Step 2: Path Difference Calculation**

$$
(S_2P)^2 - (S_1P)^2 = \left[D^2 + \left(y + \frac{d}{2}\right)^2\right] - \left[D^2 + \left(y - \frac{d}{2}\right)^2\right] = 2yd
$$

Using Pythagoras theorem on triangles S₂P N₂ and S₁P N₁.

**Step 3: Approximation for D >> d**

$$
S_2P - S_1P = \frac{2yd}{S_2P + S_1P} \approx \frac{2yd}{2D} = \frac{yd}{D}
$$

For D much greater than d and small observation angles (|y| much less than D), S₂P + S₁P ≈ 2D.

**Step 4: Fringe Width Deduction**

$$
y_n = \frac{n\lambda D}{d} \implies \beta = y_{n+1} - y_n = \frac{\lambda D}{d}
$$

The separation between any two consecutive bright (or dark) fringes is constant.

## Practice these exam-style questions

- **[8 marks]** Describe Young’s double slit experiment and derive an expression for fringe width β = λD/d.

> **Teacher''s tip:** Ensure students write: "All bright and dark fringes in YDSE have equal width β = λD/d, unlike single slit diffraction where the central maximum is double the width."','[{"name":"Fringe Width in YDSE","latex":"\\beta = \\frac{\\lambda D}{d}","explanation":"Distance between any two successive bright or dark fringes. D is screen distance, d is slit separation."},{"name":"Fringe Shift in Thin Film","latex":"\\Delta y = \\frac{D}{d} (\\mu - 1) t","explanation":"Lateral displacement of fringe pattern when a thin transparent sheet of thickness t and refractive index μ is placed in one path."}]'::jsonb,null,'published',6,'neb-12',array['Interference','Physical optics','Superposition']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Interference','Physical optics','Superposition']::text[] where slug = 'wave-optics-interference' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('thermodynamics-carnot-engine','Heat & Thermodynamics: Carnot Engine','ताप र थर्मोडायनामिक्स: कार्नो इन्जिन',12,'Heat & Thermodynamics','First-law and adiabatic-process formulas, the four reversible strokes of the Carnot cycle, and its efficiency derivation (η = 1 - T₂/T₁).','## Key points

- First Law: dQ = dU + dW (Conservation of energy)
- Adiabatic process equation: PV^γ = constant, where γ = Cp / Cv
- Carnot cycle is ideal reversible cycle consisting of 2 isothermal and 2 adiabatic operations
- Carnot efficiency depends ONLY on temperatures of source and sink: η = 1 - T₂/T₁
- No real heat engine can have 100% efficiency because sink temperature T₂ cannot be 0 K

## Derivation: Derivation of Efficiency of Carnot Reversible Heat Engine

**Step 1: Stroke 1: Isothermal Expansion at Temperature T₁**

$$
W_1 = Q_1 = n R T_1 \ln\left(\frac{V_2}{V_1}\right)
$$

Working substance absorbs heat Q₁ reversibly from source at constant temperature T₁ while expanding from V₁ to V₂.

**Step 2: Stroke 2: Adiabatic Expansion from T₁ to T₂**

$$
W_2 = \frac{n R (T_1 - T_2)}{\gamma - 1}
$$

Cylinder placed on non-conducting stand. Gas expands adiabatically until temperature falls to sink temperature T₂.

**Step 3: Stroke 3: Isothermal Compression at Temperature T₂**

$$
W_3 = -Q_2 = -n R T_2 \ln\left(\frac{V_3}{V_4}\right)
$$

Gas compressed while on sink at T₂, rejecting heat Q₂.

**Step 4: Stroke 4: Adiabatic Compression from T₂ back to T₁**

$$
W_4 = -\frac{n R (T_1 - T_2)}{\gamma - 1} = -W_2
$$

Gas compressed adiabatically back to initial state (P₁, V₁, T₁). Net work W = W₁ + W₂ + W₃ + W₄ = W₁ - |W₃|.

**Step 5: Adiabatic Relations and Final Efficiency**

$$
\frac{V_2}{V_1} = \frac{V_3}{V_4} \implies \eta = \frac{W}{Q_1} = 1 - \frac{T_2}{T_1}
$$

Combining strokes yields the classic Carnot efficiency formula.

## Practice these exam-style questions

- **[8 marks]** Describe Carnot cycle. Derive an expression for its efficiency and state Carnot theorem.

> **Teacher''s tip:** Study reminder: Temperatures T₁ and T₂ must always be converted to absolute scale (Kelvin). Students losing marks by using degrees Celsius is the #1 mistake.','[{"name":"Carnot Engine Efficiency","latex":"\\eta = 1 - \\frac{Q_2}{Q_1} = 1 - \\frac{T_2}{T_1} = \\frac{T_1 - T_2}{T_1}","explanation":"T₁ is source absolute temperature and T₂ is sink absolute temperature in Kelvin."},{"name":"Work Done in Adiabatic Expansion","latex":"W = \\frac{nR(T_1 - T_2)}{\\gamma - 1} = \\frac{P_1 V_1 - P_2 V_2}{\\gamma - 1}","explanation":"Work done purely at the expense of internal energy."}]'::jsonb,null,'published',7,'neb-12',array['Second law of thermodynamics','Thermodynamics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Second law of thermodynamics','Thermodynamics']::text[] where slug = 'thermodynamics-carnot-engine' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('vectors','Vectors','',11,'Mechanics','A vector has size and direction. A scalar has only size.','- A vector has size and direction. A scalar has only size.
- Split a vector into two parts at right angles, work with each part, then combine them.

## Key formulas

**Horizontal part**

$$F_x = F\cos\theta$$

**Vertical part**

$$F_y = F\sin\theta$$

**Resultant of two vectors**

$$R^2 = A^2 + B^2 + 2AB\cos\theta$$

> **Try it yourself:** open the [vectors experiment in the V-Lab](/lab/slope) and change the values.','[{"name":"Horizontal part","latex":"F_x = F\\cos\\theta"},{"name":"Vertical part","latex":"F_y = F\\sin\\theta"},{"name":"Resultant of two vectors","latex":"R^2 = A^2 + B^2 + 2AB\\cos\\theta"}]'::jsonb,null,'published',100,'neb-11',array['Vectors','Scalars and vectors']::text[],'slope')
on conflict (slug) do nothing;
update public.notes set topics = array['Vectors','Scalars and vectors']::text[] where slug = 'vectors' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('kinematics-and-projectiles','Kinematics and projectiles','',11,'Mechanics','A projectile moves under gravity alone. Its horizontal velocity stays constant.','- A projectile moves under gravity alone. Its horizontal velocity stays constant.
- Its vertical velocity changes by $g$ every second. Treat the two directions separately.
- The area under a velocity-time graph is the displacement.

## Key formulas

**Time of flight**

$$T = \dfrac{2u\sin\theta}{g}$$

**Greatest height**

$$H = \dfrac{u^2\sin^2\theta}{2g}$$

**Range**

$$R = \dfrac{u^2\sin 2\theta}{g}$$

> **Try it yourself:** open the [kinematics and projectiles experiment in the V-Lab](/lab/projectile) and change the values.','[{"name":"Time of flight","latex":"T = \\dfrac{2u\\sin\\theta}{g}"},{"name":"Greatest height","latex":"H = \\dfrac{u^2\\sin^2\\theta}{2g}"},{"name":"Range","latex":"R = \\dfrac{u^2\\sin 2\\theta}{g}"}]'::jsonb,null,'published',101,'neb-11',array['Kinematics']::text[],'projectile')
on conflict (slug) do nothing;
update public.notes set topics = array['Kinematics']::text[] where slug = 'kinematics-and-projectiles' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('dynamics','Dynamics','',11,'Mechanics','Force is the rate of change of momentum.','- Force is the rate of change of momentum.
- When no outside force acts, total momentum stays the same.

## Key formulas

**Newton’s second law**

$$F = ma$$

**Conservation of momentum**

$$m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2$$

> **Try it yourself:** open the [dynamics experiment in the V-Lab](/lab/slope) and change the values.','[{"name":"Newton’s second law","latex":"F = ma"},{"name":"Conservation of momentum","latex":"m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2"}]'::jsonb,null,'published',102,'neb-11',array['Dynamics','Newton’s laws of motion']::text[],'slope')
on conflict (slug) do nothing;
update public.notes set topics = array['Dynamics','Newton’s laws of motion']::text[] where slug = 'dynamics' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('work-energy-and-power','Work, energy and power','',11,'Mechanics','Work done by the net force equals the change in kinetic energy.','- Work done by the net force equals the change in kinetic energy.
- Power is the rate of doing work.

## Key formulas

**Work**

$$W = Fs\cos\theta$$

**Kinetic energy**

$$KE = \tfrac12 mv^2$$

**Power**

$$P = \dfrac{W}{t}$$
','[{"name":"Work","latex":"W = Fs\\cos\\theta"},{"name":"Kinetic energy","latex":"KE = \\tfrac12 mv^2"},{"name":"Power","latex":"P = \\dfrac{W}{t}"}]'::jsonb,null,'published',103,'neb-11',array['Work, energy and power']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Work, energy and power']::text[] where slug = 'work-energy-and-power' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('circular-motion','Circular motion','',11,'Mechanics','Velocity keeps changing direction, so the body accelerates even at constant speed.','- Velocity keeps changing direction, so the body accelerates even at constant speed.
- The acceleration points towards the centre.

## Key formulas

**Linear and angular speed**

$$v = \omega r$$

**Centripetal acceleration**

$$a = \dfrac{v^2}{r}$$

**Centripetal force**

$$F = \dfrac{mv^2}{r}$$
','[{"name":"Linear and angular speed","latex":"v = \\omega r"},{"name":"Centripetal acceleration","latex":"a = \\dfrac{v^2}{r}"},{"name":"Centripetal force","latex":"F = \\dfrac{mv^2}{r}"}]'::jsonb,null,'published',104,'neb-11',array['Circular motion','Uniform circular motion','Motion in a circle']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Circular motion','Uniform circular motion','Motion in a circle']::text[] where slug = 'circular-motion' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('simple-harmonic-motion','Simple harmonic motion','',12,'Mechanics','In simple harmonic motion the acceleration is proportional to displacement and points to the middle.','- In simple harmonic motion the acceleration is proportional to displacement and points to the middle.
- A simple pendulum’s period depends on its length and on $g$, for small swings.

## Key formulas

**Condition for SHM**

$$a = -\omega^2 x$$

**Simple pendulum**

$$T = 2\pi\sqrt{\dfrac{l}{g}}$$

> **Try it yourself:** open the [simple harmonic motion experiment in the V-Lab](/lab/pendulum) and change the values.','[{"name":"Condition for SHM","latex":"a = -\\omega^2 x"},{"name":"Simple pendulum","latex":"T = 2\\pi\\sqrt{\\dfrac{l}{g}}"}]'::jsonb,null,'published',105,'neb-12',array['Periodic motion','Simple harmonic motion','Oscillations']::text[],'pendulum')
on conflict (slug) do nothing;
update public.notes set topics = array['Periodic motion','Simple harmonic motion','Oscillations']::text[] where slug = 'simple-harmonic-motion' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('first-law-of-thermodynamics','First law of thermodynamics','',12,'Heat & Thermodynamics','Heat given to a gas raises its internal energy, does work, or both.','- Heat given to a gas raises its internal energy, does work, or both.
- The first law is conservation of energy.

## Key formulas

**First law**

$$\Delta Q = \Delta U + \Delta W$$

**Work done by a gas**

$$\Delta W = P\,\Delta V$$
','[{"name":"First law","latex":"\\Delta Q = \\Delta U + \\Delta W"},{"name":"Work done by a gas","latex":"\\Delta W = P\\,\\Delta V"}]'::jsonb,null,'published',106,'neb-12',array['First law of thermodynamics','Thermodynamics']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['First law of thermodynamics','Thermodynamics']::text[] where slug = 'first-law-of-thermodynamics' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('transfer-of-heat','Transfer of heat','',11,'Heat & Thermodynamics','Heat moves by conduction, convection and radiation.','- Heat moves by conduction, convection and radiation.
- Conduction is faster through a thin, wide slab with a large temperature difference.

## Key formulas

**Rate of conduction**

$$\dfrac{Q}{t} = \dfrac{kA(\theta_1 - \theta_2)}{x}$$
','[{"name":"Rate of conduction","latex":"\\dfrac{Q}{t} = \\dfrac{kA(\\theta_1 - \\theta_2)}{x}"}]'::jsonb,null,'published',107,'neb-11',array['Rate of heat flow','Transfer of heat']::text[],'')
on conflict (slug) do nothing;
update public.notes set topics = array['Rate of heat flow','Transfer of heat']::text[] where slug = 'transfer-of-heat' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('wave-motion','Wave motion','',12,'Wave & Optics','A wave carries energy without carrying matter along with it.','- A wave carries energy without carrying matter along with it.
- When two waves meet, their displacements add.

## Key formulas

**Wave speed**

$$v = f\lambda$$

**Progressive wave**

$$y = A\sin(\omega t - kx)$$

> **Try it yourself:** open the [wave motion experiment in the V-Lab](/lab/waves) and change the values.','[{"name":"Wave speed","latex":"v = f\\lambda"},{"name":"Progressive wave","latex":"y = A\\sin(\\omega t - kx)"}]'::jsonb,null,'published',108,'neb-12',array['Wave motion','Mechanical waves','Waves','Superposition','Waves in pipes and strings','Sound waves']::text[],'waves')
on conflict (slug) do nothing;
update public.notes set topics = array['Wave motion','Mechanical waves','Waves','Superposition','Waves in pipes and strings','Sound waves']::text[] where slug = 'wave-motion' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('dc-circuits','DC circuits','',11,'Electricity & Magnetism','Current is the rate of flow of charge.','- Current is the rate of flow of charge.
- Resistors in series add up. Resistors in parallel give a smaller total.

## Key formulas

**Ohm’s law**

$$V = IR$$

**Resistors in parallel**

$$\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2}$$

**Electric power**

$$P = VI$$

> **Try it yourself:** open the [dc circuits experiment in the V-Lab](/lab/ohm) and change the values.','[{"name":"Ohm’s law","latex":"V = IR"},{"name":"Resistors in parallel","latex":"\\dfrac{1}{R} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2}"},{"name":"Electric power","latex":"P = VI"}]'::jsonb,null,'published',109,'neb-11',array['DC circuits','Electrical circuits','Current electricity','Electricity']::text[],'ohm')
on conflict (slug) do nothing;
update public.notes set topics = array['DC circuits','Electrical circuits','Current electricity','Electricity']::text[] where slug = 'dc-circuits' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('lenses','Lenses','',11,'Wave & Optics','A convex lens can form real or virtual images. It depends on where the object is.','- A convex lens can form real or virtual images. It depends on where the object is.
- A concave lens always gives a virtual, smaller, upright image of a real object.

## Key formulas

**Lens formula**

$$\dfrac{1}{f} = \dfrac{1}{u} + \dfrac{1}{v}$$

**Power of a lens**

$$P = \dfrac{1}{f}$$

> **Try it yourself:** open the [lenses experiment in the V-Lab](/lab/lens) and change the values.','[{"name":"Lens formula","latex":"\\dfrac{1}{f} = \\dfrac{1}{u} + \\dfrac{1}{v}"},{"name":"Power of a lens","latex":"P = \\dfrac{1}{f}"}]'::jsonb,null,'published',110,'neb-11',array['Lenses','Refraction through prisms and lenses']::text[],'lens')
on conflict (slug) do nothing;
update public.notes set topics = array['Lenses','Refraction through prisms and lenses']::text[] where slug = 'lenses' and topics = '{}';

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order,course,topics,lab)
values ('semiconductors-and-the-p-n-junction','Semiconductors and the p-n junction','',12,'Modern Physics','Doping adds extra electrons (n-type) or holes (p-type).','- Doping adds extra electrons (n-type) or holes (p-type).
- A p-n junction lets current pass easily in one direction only.

> **Try it yourself:** open the [semiconductors and the p-n junction experiment in the V-Lab](/lab/diode) and change the values.','[]'::jsonb,null,'published',111,'neb-12',array['Semiconductors','Semiconductor devices']::text[],'diode')
on conflict (slug) do nothing;
update public.notes set topics = array['Semiconductors','Semiconductor devices']::text[] where slug = 'semiconductors-and-the-p-n-junction' and topics = '{}';


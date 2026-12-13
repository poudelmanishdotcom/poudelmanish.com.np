-- Starter content. Run AFTER schema.sql (SQL Editor -> paste -> Run).
-- Safe to run more than once.

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order)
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

> **Teacher''s tip:** Always draw the free-body diagram showing viscous force (6πηrv), buoyant force, and weight in Millikan’s derivation. State the assumptions for Stokes’ law and terminal motion.','[{"name":"Einstein''s Photoelectric Equation","latex":"E = h\\nu = \\phi + K_{max} = h\\nu_0 + eV_0","explanation":"Energy of incident photon equals work function plus maximum kinetic energy of ejected electron."},{"name":"Millikan''s Droplet Radius (Under Gravity)","latex":"r = \\sqrt{\\frac{9\\eta v_1}{2(\\rho - \\sigma)g}}","explanation":"Radius of oil drop where η is air viscosity, v₁ is terminal velocity under gravity, ρ is oil density, and σ is air density."},{"name":"Charge on Oil Drop","latex":"q = \\frac{6\\pi\\eta r(v_1 + v_2)}{E} = \\frac{6\\pi\\eta r(v_1 + v_2)d}{V}","explanation":"Magnitude |q| of the droplet charge, using downward terminal speed v₁ and upward terminal speed v₂."},{"name":"De Broglie Wavelength of Electron","latex":"\\lambda = \\frac{h}{p} = \\frac{h}{\\sqrt{2m_e eV}} = \\frac{1.227}{\\sqrt{V}}\\text{ nm}","explanation":"Matter wavelength for an electron accelerated through potential difference V."}]'::jsonb,null,'published',1)
on conflict (slug) do nothing;

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order)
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

> **Teacher''s tip:** Balmer transitions end at n = 2. Its familiar first lines are visible, but the series converges in the near ultraviolet. Lyman is ultraviolet; Paschen, Brackett and Pfund are infrared.','[{"name":"Radius of n-th Stationary Orbit","latex":"r_n = \\frac{\\varepsilon_0 n^2 h^2}{\\pi m e^2} = (0.529\\text{ \\AA}) \\cdot n^2","explanation":"Radius of electron orbit in hydrogen atom as a function of principal quantum number n."},{"name":"Orbital Speed of Electron","latex":"v_n = \\frac{e^2}{2\\varepsilon_0 n h} = \\frac{c}{137 n}","explanation":"Speed of electron in n-th orbit inversely proportional to n."},{"name":"Total Energy of Electron in n-th Orbit","latex":"E_n = -\\frac{m e^4}{8\\varepsilon_0^2 n^2 h^2} = -\\frac{13.6}{n^2}\\text{ eV}","explanation":"Sum of kinetic energy (+13.6/n²) and potential energy (-27.2/n²)."},{"name":"Rydberg Formula for Wave Number","latex":"\\bar{\\nu} = \\frac{1}{\\lambda} = R_H \\left( \\frac{1}{n_1^2} - \\frac{1}{n_2^2} \\right)","explanation":"Rydberg constant R_H = 1.097 × 10⁷ m⁻¹."}]'::jsonb,null,'published',2)
on conflict (slug) do nothing;

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order)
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

> **Teacher''s tip:** Crucial distinction: The angle θ in Bragg’s law is the GLANCING angle with the crystal surface, NOT the angle with the normal as in Snell’s law.','[{"name":"Duane-Hunt Cutoff Wavelength","latex":"\\lambda_{min} = \\frac{hc}{eV} = \\frac{12400}{V}\\text{ \\AA}","explanation":"Shortest wavelength possible when an electron converts 100% of kinetic energy into a single photon."},{"name":"Bragg''s Diffraction Law","latex":"2d \\sin\\theta = n\\lambda","explanation":"Path difference between reflected X-ray waves from adjacent crystal planes separated by distance d."},{"name":"Moseley''s Law","latex":"\\sqrt{\\nu} = a(Z - b)","explanation":"Linear relation between square root of frequency of characteristic line and atomic number Z."}]'::jsonb,null,'published',3)
on conflict (slug) do nothing;

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order)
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

> **Teacher''s tip:** State -dN/dt = λN, define λ, show the integration limits and then substitute N = N₀/2 for the half-life. Marks depend on the question and its official scheme.','[{"name":"Mass Defect & Binding Energy","latex":"BE = \\Delta m \\cdot 931.5\\text{ MeV} = [Z m_p + (A-Z)m_n - M_N] \\cdot 931.5\\text{ MeV}","explanation":"For the 931.5 MeV conversion, every mass in the difference must be expressed in atomic mass units (u); equivalently BE = Δm c². Use nuclear masses with proton/neutron masses."},{"name":"Radioactive Decay Law","latex":"N(t) = N_0 e^{-\\lambda t} \\quad \\text{and} \\quad A(t) = -\\frac{dN}{dt} = \\lambda N","explanation":"Exponential decay of undecayed parent nuclei over time."},{"name":"Half-Life Relation","latex":"T_{1/2} = \\frac{\\ln 2}{\\lambda} = \\frac{0.693}{\\lambda}","explanation":"Time required for half of radioactive nuclei in a sample to disintegrate."}]'::jsonb,null,'published',4)
on conflict (slug) do nothing;

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order)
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

> **Teacher''s tip:** Make sure to draw neat input and output waveforms showing all peaks aligned. Follow the mark allocation in the actual question; waveform marks are not fixed across all papers.','[{"name":"Rectifier Efficiency Formula","latex":"\\eta = \\frac{P_{dc}}{P_{ac}} = \\frac{I_{dc}^2 R_L}{I_{rms}^2 (r_f + R_L)}","explanation":"Ratio of DC output power across load to AC input power supplied."},{"name":"Full-Wave DC Current & Voltage","latex":"I_{dc} = \\frac{2 I_0}{\\pi} \\approx 0.637 I_0, \\quad V_{dc} = \\frac{2 V_0}{\\pi}","explanation":"Average output current across load resistor in full wave rectification."},{"name":"Ripple Factor","latex":"r = \\sqrt{\\left(\\frac{I_{rms}}{I_{dc}}\\right)^2 - 1} = 0.482 \\text{ (Full Wave)}, \\quad 1.21 \\text{ (Half Wave)}","explanation":"Measure of unwanted AC component remaining in rectified output."}]'::jsonb,null,'published',5)
on conflict (slug) do nothing;

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order)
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

> **Teacher''s tip:** Ensure students write: "All bright and dark fringes in YDSE have equal width β = λD/d, unlike single slit diffraction where the central maximum is double the width."','[{"name":"Fringe Width in YDSE","latex":"\\beta = \\frac{\\lambda D}{d}","explanation":"Distance between any two successive bright or dark fringes. D is screen distance, d is slit separation."},{"name":"Fringe Shift in Thin Film","latex":"\\Delta y = \\frac{D}{d} (\\mu - 1) t","explanation":"Lateral displacement of fringe pattern when a thin transparent sheet of thickness t and refractive index μ is placed in one path."}]'::jsonb,null,'published',6)
on conflict (slug) do nothing;

insert into public.notes (slug,title,nepali_title,grade,unit,summary,body,formulas,pdf_url,status,sort_order)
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

> **Teacher''s tip:** Study reminder: Temperatures T₁ and T₂ must always be converted to absolute scale (Kelvin). Students losing marks by using degrees Celsius is the #1 mistake.','[{"name":"Carnot Engine Efficiency","latex":"\\eta = 1 - \\frac{Q_2}{Q_1} = 1 - \\frac{T_2}{T_1} = \\frac{T_1 - T_2}{T_1}","explanation":"T₁ is source absolute temperature and T₂ is sink absolute temperature in Kelvin."},{"name":"Work Done in Adiabatic Expansion","latex":"W = \\frac{nR(T_1 - T_2)}{\\gamma - 1} = \\frac{P_1 V_1 - P_2 V_2}{\\gamma - 1}","explanation":"Work done purely at the expense of internal energy."}]'::jsonb,null,'published',7)
on conflict (slug) do nothing;

do $seed$ begin if (select count(*) from public.questions) = 0 then
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('electrons-and-photons','MCQ',1,'Work Function & Kinetic Energy','When ultraviolet light of wavelength 300 nm is incident on a metal surface, photoelectrons are emitted. If the frequency of incident radiation is doubled, the maximum kinetic energy of the emitted photoelectrons will:','["Remain unchanged","Be doubled","Become more than double","Become less than double"]'::jsonb,2,'According to Einstein''s equation, K_max = hν - φ. When frequency is doubled: K''_max = h(2ν) - φ = 2(hν - φ) + φ = 2 K_max + φ. Since work function φ > 0, the new maximum kinetic energy is strictly GREATER than twice the initial kinetic energy.','published',1,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('bohr-atom-and-spectral-series','MCQ',1,'Bohr Radius Ratio in Hydrogen','According to Bohr''s atomic theory, the ratio of the radius of the first orbit to that of the second orbit in a hydrogen atom is:','["1 : 2","1 : 4","2 : 1","4 : 1"]'::jsonb,1,'From Bohr''s formula, radius r_n ∝ n². Therefore, r₁ / r₂ = 1² / 2² = 1 / 4. The ratio is 1:4.','published',2,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('x-rays-and-braggs-law','MCQ',1,'Cutoff Wavelength of X-Rays','The minimum cutoff wavelength (λ_min) of continuous X-rays produced in a Coolidge tube depends primarily on:','["Atomic number of target material","Accelerating potential applied across tube (V)","Filament heating current","Nature of gas inside tube"]'::jsonb,1,'From Duane-Hunt law: λ_min = hc / (eV). The shortest cutoff wavelength depends exclusively on the accelerating potential difference V between cathode and target anode, independent of the target material.','published',3,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('nuclear-physics-and-radioactivity','MCQ',1,'Radioactive Sample Remaining Fraction','A radioactive element has a half-life of 20 days. The fraction of the original sample remaining undecayed after 60 days is:','["1/2","1/4","1/8","1/16"]'::jsonb,2,'Number of half-lives n = t / T_½ = 60 / 20 = 3. Remaining fraction N / N₀ = (1/2)ⁿ = (1/2)³ = 1/8.','published',4,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('semiconductors-and-rectifiers','MCQ',1,'Semiconductor Depletion Layer','When a p-n junction diode is reverse-biased, the width of the depletion layer:','["Increases","Decreases","Remains unaffected","Becomes zero"]'::jsonb,0,'Under reverse bias, the external battery pulls majority carriers (holes in p-region, electrons in n-region) away from the junction, thereby broadening the immobile ion space-charge region (depletion layer).','published',5,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('thermodynamics-carnot-engine','MCQ',1,'Carnot Engine Efficiency','A Carnot engine operates between temperatures of 227°C and 27°C. Its theoretical thermal efficiency is:','["20%","40%","50%","88%"]'::jsonb,1,'Convert to absolute Kelvin: T₁ = 227 + 273 = 500 K, T₂ = 27 + 273 = 300 K. Efficiency η = 1 - (T₂ / T₁) = 1 - (300 / 500) = 1 - 0.6 = 0.40 = 40%.','published',6,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('electrons-and-photons','Short',4,'Explain Photoelectric Characteristics via Einstein’s Equation','State Einstein’s photoelectric equation. Explain on its basis: (i) why there is a threshold frequency, and (ii) why photoelectric emission is instantaneous.','[]'::jsonb,null,'**Model answer**

- Einstein''s Photoelectric Equation: hν = φ + ½mv_max², where hν is energy of incident photon, φ is work function of target metal, and ½mv_max² is maximum kinetic energy of emitted photoelectrons.
- (i) Existence of Threshold Frequency: Since kinetic energy cannot be negative, photoemission requires hν ≥ φ, which means ν ≥ φ/h. The minimum frequency ν₀ = φ/h is the threshold frequency. Radiation with frequency ν < ν₀ cannot overcome the surface binding energy, regardless of light intensity.
- (ii) Instantaneous Emission: In quantum theory, light interacts as discrete localized packets (photons). An electron absorbs a photon in a single interaction; the photon is absorbed, so this is not an elastic collision. Unlike classical wave theory, there is no progressive energy accumulation time required.

**Marking scheme**

| Point | Marks |
|---|---|
| Statement of Einstein equation hν = φ + K_max with terms defined | 1 |
| Explanation of threshold frequency (ν < ν₀ => K_max < 0, unphysical) | 1.5 |
| Explanation of instantaneous emission (single photon-electron collision) | 1.5 |','published',7,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('x-rays-and-braggs-law','Short',4,'Bragg’s Law Formulation & Why Light Gratings Fail for X-Rays','State Bragg’s law of X-ray diffraction and derive the formula 2d sin θ = nλ. Explain why ordinary optical diffraction gratings are unsuitable for resolving X-ray diffraction in this experiment.','[]'::jsonb,null,'**Model answer**

- Bragg''s Law states that when a monochromatic X-ray beam strikes parallel crystal planes at glancing angle θ, constructive interference occurs when the path difference between waves reflected from adjacent planes is an integral multiple of the wavelength: 2d sin θ = nλ.
- Derivation: For two parallel planes separated by distance d, the lower ray travels an extra path before reflection (d sin θ) and after reflection (d sin θ). Total path difference Δx = 2d sin θ. For constructive interference, Δx = nλ, yielding 2d sin θ = nλ.
- Why Ordinary Optical Gratings Are Unsuitable: Noticeable diffraction requires the obstacle/slit spacing (d) to be comparable in size to the wavelength (λ). Optical diffraction gratings have ruling separation of order 10⁻⁶ m (microns), whereas X-rays have tiny wavelengths of order 10⁻¹⁰ m (0.1 nm). Therefore, λ/d ≈ 10⁻⁴, producing negligible diffraction angles. Crystal lattice spacings (roughly 0.1–0.3 nm) give useful diffraction angles. Specially designed X-ray gratings also exist.

**Marking scheme**

| Point | Marks |
|---|---|
| Derivation of 2d sin θ = nλ with ray path diagram | 2.5 |
| Explanation of grating spacing comparison (d vs λ) | 1.5 |','published',8,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('nuclear-physics-and-radioactivity','Short',4,'Nuclear Binding Energy Curve & Stability','Sketch the curve showing binding energy per nucleon (BE/A) as a function of mass number A. Using this curve, explain why both nuclear fission and nuclear fusion release energy.','[]'::jsonb,null,'**Model answer**

- The Binding Energy per nucleon curve rises sharply from light nuclei (²H ≈ 1.1 MeV) up to a broad plateau between A = 30 and 170 with a maximum in the iron–nickel region (about 8.8 MeV/nucleon; the highest value is at ⁶²Ni), and then gently decreases to ~7.6 MeV/nucleon for heavy nuclei like ²³⁸U.
- Explanation of Nuclear Fission: When a heavy, less stable nucleus (like ²³⁵U with BE/A ≈ 7.6 MeV) splits into two intermediate nuclei (like Ba and Kr with BE/A ≈ 8.5 MeV), the binding energy per nucleon increases. The daughter nuclei are more tightly bound, and the mass difference is released as massive kinetic energy and radiation.
- Explanation of Nuclear Fusion: When two light nuclei (like ²H and ³H with low BE/A ≈ 1.1–2.8 MeV) fuse to form a helium nucleus ⁴He (BE/A ≈ 7.1 MeV), there is an enormous leap in binding energy per nucleon, liberating huge amounts of thermonuclear energy.

**Marking scheme**

| Point | Marks |
|---|---|
| Neat graph of BE/A versus mass number A with key landmarks | 1.5 |
| Explanation of nuclear fission of heavy nuclei | 1.25 |
| Explanation of nuclear fusion of lighter nuclei | 1.25 |','published',9,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('electrons-and-photons','Long',8,'Millikan’s Oil Drop Experiment (Full Theory & Derivation)','Describe Millikan’s oil drop experiment to determine the charge of an electron. Deduce necessary mathematical expressions for (a) the radius of the oil drop, and (b) the charge carried by the drop.','[]'::jsonb,null,'**Model answer**

- Apparatus: Two parallel metallic plates separated by distance d in an enclosed chamber with glass windows. Highly insulating oil is sprayed via an atomizer into the upper chamber; droplets pick up frictional charge and enter through a pinhole. An X-ray beam ionizes surrounding air to add charges to drops. A traveling microscope with micrometer eyepiece observes the droplets.
- Part A: Motion Under Gravity Alone (Downward Terminal Velocity v₁): When electric field is OFF, the droplet of radius r, density ρ falls in air of density σ and viscosity η. Forces acting: Weight W = 4/3 π r³ ρ g (downward), Upthrust U = 4/3 π r³ σ g (upward), Viscous force F_v = 6 π η r v₁ (upward). At terminal speed: W - U = F_v => 4/3 π r³ (ρ - σ) g = 6 π η r v₁. Solving for radius: r = √[ 9η v₁ / (2(ρ - σ)g) ].
- Part B: Motion Under Electric Field (Upward Terminal Velocity v₂): A potential difference V is applied so the top plate is positive and electric field E = V/d directs downward, exerting upward electrical force of magnitude F_e = |q|E on negatively charged drop. Upward electrical force balances effective weight and downward viscous drag: qE - (W - U) = 6 π η r v₂. But (W - U) = 6 π η r v₁. Thus, qE = 6 π η r (v₁ + v₂). Substituting E = V/d: q = [ 6 π η r (v₁ + v₂) d ] / V.
- Part C: Quantization Conclusion: By repeating measurements for thousands of droplets of varying sizes, Millikan discovered that the magnitude |q| of the charge on each drop was an integer multiple of a fundamental unit: q = n·e, where e = 1.602 × 10⁻¹⁹ C.

**Marking scheme**

| Point | Marks |
|---|---|
| Experimental apparatus description and neat labeled diagram | 2 |
| Motion under gravity alone & Stokes’ law deduction of drop radius r | 2 |
| Motion under electric field & complete charge deduction q | 2.5 |
| Conclusion on charge quantization (q = ne) | 1.5 |','published',10,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('bohr-atom-and-spectral-series','Long',8,'Bohr’s Postulates & Hydrogen Energy Levels Derivation','State Bohr’s postulates for the hydrogen atom. Deduce an expression for the radius of the n-th stationary orbit and show that the total energy of an electron in the n-th orbit is inversely proportional to n².','[]'::jsonb,null,'**Model answer**

- Bohr’s Postulates: (1) An electron revolves around the nucleus only in certain stable, non-radiating orbits where centripetal force is supplied by Coulomb electrostatic attraction. (2) Only those orbits are permitted in which orbital angular momentum is an integral multiple of h/(2π): L = mvr = nh/(2π). (3) Radiation is emitted or absorbed only when an electron jumps from one stationary state (E_i) to another (E_f): hν = |E_i - E_f|; emission requires E_i > E_f, and absorption requires E_f > E_i.
- Radius Derivation: Balancing Coulomb force with centripetal force: m v² / r = (1 / 4πε₀) (e² / r²) => m v² r = e² / (4πε₀). From second postulate: v = n h / (2π m r). Substituting v: m (n² h² / (4π² m² r²)) r = e² / (4πε₀) => r_n = (ε₀ n² h²) / (π m e²). For ground state n = 1 in hydrogen, r₁ = 0.529 × 10⁻¹⁰ m = 0.529 Å.
- Total Energy Derivation: Kinetic Energy K = ½ m v² = e² / (8πε₀ r). Potential Energy U = -(1 / 4πε₀) (e² / r). Total Energy E = K + U = -e² / (8πε₀ r). Substituting r_n: E_n = - [ m e⁴ ] / [ 8 ε₀² n² h² ]. Substituting fundamental constants yields: E_n = -13.6 / n² eV.
- Significance of Negative Sign: The negative sign indicates that the electron is bound to the nucleus by attractive electrostatic forces. Work must be done from outside to detach the electron and take it to infinity (E_∞ = 0).

**Marking scheme**

| Point | Marks |
|---|---|
| Three Bohr postulates clearly stated | 2 |
| Derivation of orbital radius r_n = ε₀ n² h² / (π m e²) | 2 |
| Derivation of total energy E_n = -13.6 / n² eV | 2 |
| Explanation of negative sign and energy level diagram | 2 |','published',11,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('electrons-and-photons','Numerical',4,'Photoelectric Stopping Potential & Work Function','Light of wavelength 2000 Å falls on an aluminum surface. In aluminum, 4.2 eV energy is required to remove an electron. Calculate: (a) the maximum kinetic energy of the photoelectrons, (b) the stopping potential, and (c) the threshold wavelength. (Given: h = 6.63 × 10⁻³⁴ J·s, c = 3 × 10⁸ m/s, 1 eV = 1.6 × 10⁻¹⁹ J).','[]'::jsonb,null,'**Given**

- Incident wavelength (λ): 2000 Å = 2000 × 10⁻¹⁰ m = 2 × 10⁻⁷ m
- Work function (φ): 4.2 eV
- Planck constant (h): 6.63 × 10⁻³⁴ J·s
- Speed of light (c): 3 × 10⁸ m/s
- Charge of electron (e): 1.6 × 10⁻¹⁹ C

**Formula used:** E = hc / λ; K_max = E - φ; V₀ = K_max / e; λ₀ = hc / φ

**Solution**

- Calculate incident photon energy: E = (6.63 × 10⁻³⁴ × 3 × 10⁸) / (2 × 10⁻⁷) = 9.945 × 10⁻¹⁹ J = (9.945 × 10⁻¹⁹) / (1.6 × 10⁻¹⁹) = 6.216 eV
- Calculate maximum kinetic energy: K_max = E - φ = 6.216 eV - 4.2 eV = 2.016 eV (or 3.226 × 10⁻¹⁹ J)
- Calculate stopping potential: Since K_max = eV₀, V₀ = 2.016 V
- Calculate threshold wavelength: λ₀ = hc / φ = (6.63 × 10⁻³⁴ × 3 × 10⁸) / (4.2 × 1.6 × 10⁻¹⁹) = 2.96 × 10⁻⁷ m = 2960 Å

**Answer:** K_max = 2.02 eV; Stopping Potential V₀ = 2.02 V; Threshold wavelength λ₀ = 2960 Å','published',12,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('bohr-atom-and-spectral-series','Numerical',4,'Hydrogen Balmer Series Wavelength & Frequency','Calculate the wavelength and frequency of the H_α line (the first line) of the Balmer series in the hydrogen spectrum. (Given: Rydberg constant R_H = 1.097 × 10⁷ m⁻¹).','[]'::jsonb,null,'**Given**

- Lower state (n₁): 2 (Balmer series condition)
- Upper state (n₂): 3 (First line H_α transition)
- Rydberg constant (R_H): 1.097 × 10⁷ m⁻¹
- Speed of light (c): 3 × 10⁸ m/s

**Formula used:** 1 / λ = R_H [ 1 / n₁² - 1 / n₂² ] and ν = c / λ

**Solution**

- Substitute n₁ = 2 and n₂ = 3 into Rydberg formula: 1 / λ = 1.097 × 10⁷ [ 1/4 - 1/9 ]
- Simplify fraction: (9 - 4) / 36 = 5 / 36
- 1 / λ = 1.097 × 10⁷ × (5 / 36) = 1.5236 × 10⁶ m⁻¹
- Wavelength λ = 1 / (1.5236 × 10⁶) = 6.563 × 10⁻⁷ m = 656.3 nm = 6563 Å (Red color in visible spectrum)
- Frequency ν = c / λ = (3 × 10⁸) / (6.563 × 10⁻⁷) = 4.57 × 10¹⁴ Hz

**Answer:** Wavelength λ = 656.3 nm (6563 Å); Frequency ν = 4.57 × 10¹⁴ Hz','published',13,12,true);
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice)
values ('nuclear-physics-and-radioactivity','Numerical',4,'Radioactive Decay Constant & Disintegration Rate','The half-life of Radon is 3.8 days. Find: (a) the decay constant per second, and (b) the time taken for 75% of a given radon sample to decay.','[]'::jsonb,null,'**Given**

- Half-life T_½: 3.8 days = 3.8 × 24 × 3600 s = 328,320 s
- Decayed percentage: 75% (Remaining undecayed N = 25% of N₀ = N₀ / 4)

**Formula used:** λ = 0.693 / T_½ and N / N₀ = (1/2)ⁿ where t = n · T_½

**Solution**

- Decay constant λ = 0.693 / 328,320 s = 2.11 × 10⁻⁶ s⁻¹
- Fraction remaining undecayed: N / N₀ = 100% - 75% = 25% = 1/4
- Since (1/2)ⁿ = 1/4 = (1/2)², the number of elapsed half-lives n = 2
- Total time required t = n × T_½ = 2 × 3.8 days = 7.6 days

**Answer:** Decay constant λ = 2.11 × 10⁻⁶ s⁻¹; Time taken = 7.6 days','published',14,12,true);
end if; end $seed$;

insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values ('how-to-study-modern-physics-for-neb','How to study Modern Physics for the NEB Class 12 exam','A simple weekly plan: read the derivation, close the book, rewrite it, then solve two numericals.','Modern Physics carries a big share of marks in the NEB Class 12 paper, and most of it is predictable: a few standard derivations and a handful of numerical types.

## A simple weekly routine

1. **Read one derivation** from the notes and understand every step.
2. **Close the book and rewrite it** from memory. Check where you got stuck.
3. **Solve two numericals** on the same topic from the practice bank.
4. **Take the quick quiz** for that chapter.

## Formulas to know by heart

- Photoelectric equation: $h\nu = \phi + eV_0$
- Bohr energy levels: $E_n = -\dfrac{13.6}{n^2}\ \text{eV}$
- Decay law: $N = N_0 e^{-\lambda t}$, with $T_{1/2} = \dfrac{0.693}{\lambda}$

> Write units at every step. Many marks are lost on units, not on physics.

Use the formula sheet for last-minute revision and the Physics Lab to *see* what each equation means.',null,'published','2026-11-23T00:00:00.000Z')
on conflict (slug) do nothing;

do $plans$ begin if (select count(*) from public.plans) = 0 then
insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values ('one_to_one','One-to-one session','A private online session on any physics topic or doubt you choose.',1000,'per hour','["Any Class 11 or 12 topic","Solve your own doubts and questions","Google Meet or Zoom","Pick a time that suits you"]'::jsonb,0,false,'published',1);
insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values ('online_class','Online class — monthly','Live group classes covering the NEB syllabus chapter by chapter.',2500,'per month','["Live classes every week","All premium videos and mock tests","Doubt-clearing sessions","Notes and practice sets"]'::jsonb,30,true,'published',2);
insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values ('premium','Premium self-study','Unlock every premium video lesson and mock test for one month.',500,'per month','["All premium video lessons","All premium mock tests with ranking","Study at your own pace"]'::jsonb,30,false,'published',3);
end if; end $plans$;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order)
values ('modern-physics-quick-test','Modern Physics — quick test','Six MCQs from Electrons & Photons, Bohr atom, X-rays, Radioactivity, Semiconductors and Thermodynamics.',12,10,0,true,'published',1)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, position)
select t.id, x.id, x.sort_order from public.mock_tests t, public.questions x
where t.slug = 'modern-physics-quick-test' and x.type = 'MCQ'
on conflict do nothing;

insert into public.settings (id, value) values (1, '{"site_name":"Manish Poudel Physics","tagline":"NEB Class 11 & 12 Physics, made clear","hero_title":"Understand Physics. Score with confidence.","hero_subtitle":"Clear Class 11 & 12 notes, video lessons, mock tests and one-to-one guidance from Manish Poudel, physics teacher in Kathmandu.","about_title":"About Manish Poudel","about_body":"I teach physics to Class 12 students in Kathmandu. This site collects my notes, worked derivations and practice questions so you can revise at your own pace.\n\nStart with a chapter, work through each derivation step by step, then test yourself in the practice section. Use the lab to see how the equations behave.\n\nThese are selected study resources: always follow your prescribed textbook and the current NEB syllabus for complete coverage.","phone":"","whatsapp":"","email":"","location":"Kathmandu, Nepal","facebook":"","youtube":"","announcement":"","teacher_photo_url":"","teacher_credentials":"Physics teacher · Kathmandu","esewa_id":"","khalti_id":"","bank_details":"","payment_qr_url":"","payment_note":"After paying, upload a screenshot of the payment. Your booking is confirmed once the payment is checked (usually within a few hours).","teacher_name":"Manish Poudel"}'::jsonb) on conflict (id) do nothing;

-- STEP 3 of 3: questions, tests, solved questions, timetable and settings. Run after step 2. Safe to run more than once.

do $seed$ begin if (select count(*) from public.questions where seed_key is null) = 0 then
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('electrons-and-photons','MCQ',1,'Work Function & Kinetic Energy','When ultraviolet light of wavelength 300 nm is incident on a metal surface, photoelectrons are emitted. If the frequency of incident radiation is doubled, the maximum kinetic energy of the emitted photoelectrons will:','["Remain unchanged","Be doubled","Become more than double","Become less than double"]'::jsonb,2,'According to Einstein''s equation, K_max = hν - φ. When frequency is doubled: K''_max = h(2ν) - φ = 2(hν - φ) + φ = 2 K_max + φ. Since work function φ > 0, the new maximum kinetic energy is strictly GREATER than twice the initial kinetic energy.','published',1,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('bohr-atom-and-spectral-series','MCQ',1,'Bohr Radius Ratio in Hydrogen','According to Bohr''s atomic theory, the ratio of the radius of the first orbit to that of the second orbit in a hydrogen atom is:','["1 : 2","1 : 4","2 : 1","4 : 1"]'::jsonb,1,'From Bohr''s formula, radius r_n ∝ n². Therefore, r₁ / r₂ = 1² / 2² = 1 / 4. The ratio is 1:4.','published',2,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('x-rays-and-braggs-law','MCQ',1,'Cutoff Wavelength of X-Rays','The minimum cutoff wavelength (λ_min) of continuous X-rays produced in a Coolidge tube depends primarily on:','["Atomic number of target material","Accelerating potential applied across tube (V)","Filament heating current","Nature of gas inside tube"]'::jsonb,1,'From Duane-Hunt law: λ_min = hc / (eV). The shortest cutoff wavelength depends exclusively on the accelerating potential difference V between cathode and target anode, independent of the target material.','published',3,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('nuclear-physics-and-radioactivity','MCQ',1,'Radioactive Sample Remaining Fraction','A radioactive element has a half-life of 20 days. The fraction of the original sample remaining undecayed after 60 days is:','["1/2","1/4","1/8","1/16"]'::jsonb,2,'Number of half-lives n = t / T_½ = 60 / 20 = 3. Remaining fraction N / N₀ = (1/2)ⁿ = (1/2)³ = 1/8.','published',4,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('semiconductors-and-rectifiers','MCQ',1,'Semiconductor Depletion Layer','When a p-n junction diode is reverse-biased, the width of the depletion layer:','["Increases","Decreases","Remains unaffected","Becomes zero"]'::jsonb,0,'Under reverse bias, the external battery pulls majority carriers (holes in p-region, electrons in n-region) away from the junction, thereby broadening the immobile ion space-charge region (depletion layer).','published',5,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('thermodynamics-carnot-engine','MCQ',1,'Carnot Engine Efficiency','A Carnot engine operates between temperatures of 227°C and 27°C. Its theoretical thermal efficiency is:','["20%","40%","50%","88%"]'::jsonb,1,'Convert to absolute Kelvin: T₁ = 227 + 273 = 500 K, T₂ = 27 + 273 = 300 K. Efficiency η = 1 - (T₂ / T₁) = 1 - (300 / 500) = 1 - 0.6 = 0.40 = 40%.','published',6,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('electrons-and-photons','Short',4,'Explain Photoelectric Characteristics via Einstein’s Equation','State Einstein’s photoelectric equation. Explain on its basis: (i) why there is a threshold frequency, and (ii) why photoelectric emission is instantaneous.','[]'::jsonb,null,'**Model answer**

- Einstein''s Photoelectric Equation: hν = φ + ½mv_max², where hν is energy of incident photon, φ is work function of target metal, and ½mv_max² is maximum kinetic energy of emitted photoelectrons.
- (i) Existence of Threshold Frequency: Since kinetic energy cannot be negative, photoemission requires hν ≥ φ, which means ν ≥ φ/h. The minimum frequency ν₀ = φ/h is the threshold frequency. Radiation with frequency ν < ν₀ cannot overcome the surface binding energy, regardless of light intensity.
- (ii) Instantaneous Emission: In quantum theory, light interacts as discrete localized packets (photons). An electron absorbs a photon in a single interaction; the photon is absorbed, so this is not an elastic collision. Unlike classical wave theory, there is no progressive energy accumulation time required.

**Marking scheme**

| Point | Marks |
|---|---|
| Statement of Einstein equation hν = φ + K_max with terms defined | 1 |
| Explanation of threshold frequency (ν < ν₀ => K_max < 0, unphysical) | 1.5 |
| Explanation of instantaneous emission (single photon-electron collision) | 1.5 |','published',7,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('x-rays-and-braggs-law','Short',4,'Bragg’s Law Formulation & Why Light Gratings Fail for X-Rays','State Bragg’s law of X-ray diffraction and derive the formula 2d sin θ = nλ. Explain why ordinary optical diffraction gratings are unsuitable for resolving X-ray diffraction in this experiment.','[]'::jsonb,null,'**Model answer**

- Bragg''s Law states that when a monochromatic X-ray beam strikes parallel crystal planes at glancing angle θ, constructive interference occurs when the path difference between waves reflected from adjacent planes is an integral multiple of the wavelength: 2d sin θ = nλ.
- Derivation: For two parallel planes separated by distance d, the lower ray travels an extra path before reflection (d sin θ) and after reflection (d sin θ). Total path difference Δx = 2d sin θ. For constructive interference, Δx = nλ, yielding 2d sin θ = nλ.
- Why Ordinary Optical Gratings Are Unsuitable: Noticeable diffraction requires the obstacle/slit spacing (d) to be comparable in size to the wavelength (λ). Optical diffraction gratings have ruling separation of order 10⁻⁶ m (microns), whereas X-rays have tiny wavelengths of order 10⁻¹⁰ m (0.1 nm). Therefore, λ/d ≈ 10⁻⁴, producing negligible diffraction angles. Crystal lattice spacings (roughly 0.1–0.3 nm) give useful diffraction angles. Specially designed X-ray gratings also exist.

**Marking scheme**

| Point | Marks |
|---|---|
| Derivation of 2d sin θ = nλ with ray path diagram | 2.5 |
| Explanation of grating spacing comparison (d vs λ) | 1.5 |','published',8,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('nuclear-physics-and-radioactivity','Short',4,'Nuclear Binding Energy Curve & Stability','Sketch the curve showing binding energy per nucleon (BE/A) as a function of mass number A. Using this curve, explain why both nuclear fission and nuclear fusion release energy.','[]'::jsonb,null,'**Model answer**

- The Binding Energy per nucleon curve rises sharply from light nuclei (²H ≈ 1.1 MeV) up to a broad plateau between A = 30 and 170 with a maximum in the iron–nickel region (about 8.8 MeV/nucleon; the highest value is at ⁶²Ni), and then gently decreases to ~7.6 MeV/nucleon for heavy nuclei like ²³⁸U.
- Explanation of Nuclear Fission: When a heavy, less stable nucleus (like ²³⁵U with BE/A ≈ 7.6 MeV) splits into two intermediate nuclei (like Ba and Kr with BE/A ≈ 8.5 MeV), the binding energy per nucleon increases. The daughter nuclei are more tightly bound, and the mass difference is released as massive kinetic energy and radiation.
- Explanation of Nuclear Fusion: When two light nuclei (like ²H and ³H with low BE/A ≈ 1.1–2.8 MeV) fuse to form a helium nucleus ⁴He (BE/A ≈ 7.1 MeV), there is an enormous leap in binding energy per nucleon, liberating huge amounts of thermonuclear energy.

**Marking scheme**

| Point | Marks |
|---|---|
| Neat graph of BE/A versus mass number A with key landmarks | 1.5 |
| Explanation of nuclear fission of heavy nuclei | 1.25 |
| Explanation of nuclear fusion of lighter nuclei | 1.25 |','published',9,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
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
| Conclusion on charge quantization (q = ne) | 1.5 |','published',10,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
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
| Explanation of negative sign and energy level diagram | 2 |','published',11,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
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

**Answer:** K_max = 2.02 eV; Stopping Potential V₀ = 2.02 V; Threshold wavelength λ₀ = 2960 Å','published',12,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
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

**Answer:** Wavelength λ = 656.3 nm (6563 Å); Frequency ν = 4.57 × 10¹⁴ Hz','published',13,12,true,'neb-12');
insert into public.questions (note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('nuclear-physics-and-radioactivity','Numerical',4,'Radioactive Decay Constant & Disintegration Rate','The half-life of Radon is 3.8 days. Find: (a) the decay constant per second, and (b) the time taken for 75% of a given radon sample to decay.','[]'::jsonb,null,'**Given**

- Half-life T_½: 3.8 days = 3.8 × 24 × 3600 s = 328,320 s
- Decayed percentage: 75% (Remaining undecayed N = 25% of N₀ = N₀ / 4)

**Formula used:** λ = 0.693 / T_½ and N / N₀ = (1/2)ⁿ where t = n · T_½

**Solution**

- Decay constant λ = 0.693 / 328,320 s = 2.11 × 10⁻⁶ s⁻¹
- Fraction remaining undecayed: N / N₀ = 100% - 75% = 25% = 1/4
- Since (1/2)ⁿ = 1/4 = (1/2)², the number of elapsed half-lives n = 2
- Total time required t = n × T_½ = 2 × 3.8 days = 7.6 days

**Answer:** Decay constant λ = 2.11 × 10⁻⁶ s⁻¹; Time taken = 7.6 days','published',14,12,true,'neb-12');
end if; end $seed$;

insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:vectors:0','vectors','MCQ',1,'','Forces of 3 N and 4 N act at right angles. Their resultant is:','["1 N","5 N","7 N","12 N"]'::jsonb,1,'At right angles, $R^2 = 3^2 + 4^2 = 25$, so $R = 5$ N.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:vectors:1','vectors','MCQ',1,'','A 50 N force acts at 37° above the horizontal. Its horizontal part is about:','["30 N","37 N","40 N","50 N"]'::jsonb,2,'$50 \times \cos 37° = 39.9$ N, which is about 40 N.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:vectors:2','vectors','MCQ',1,'','Two equal vectors have a resultant the same size as each of them. The angle between them is:','["60°","90°","120°","180°"]'::jsonb,2,'Put $R = A = B$ in $R^2 = A^2 + B^2 + 2AB\cos\theta$. Then $\cos\theta = -\tfrac12$ and $\theta = 120°$.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:kinematics:0','kinematics-and-projectiles','MCQ',1,'','Two balls are kicked at the same speed, one at 30° and one at 60°. Which lands further away?','["The ball at 60°","The ball at 30°","Both land at the same distance","It depends on their masses"]'::jsonb,2,'Range depends on $\sin 2\theta$. Twice 30° is 60° and twice 60° is 120°, and both have the same sine.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:kinematics:1','kinematics-and-projectiles','MCQ',1,'','At the highest point of its path, a projectile’s velocity is:','["Zero","Horizontal only","Vertical only","Equal to its launch velocity"]'::jsonb,1,'Only the vertical part is zero at the top. The horizontal part never changes.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:kinematics:2','kinematics-and-projectiles','MCQ',1,'','A car speeds up steadily from rest to 12 m/s in 4 s, then keeps that speed for 4 s. How far does it go?','["48 m","72 m","84 m","96 m"]'::jsonb,1,'Area under the graph: $\tfrac12 \times 4 \times 12 + 4 \times 12 = 24 + 48 = 72$ m.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:dynamics:0','dynamics','MCQ',1,'','A net force of 10 N acts on a 2 kg body. Its acceleration is:','["0.2 m/s²","5 m/s²","12 m/s²","20 m/s²"]'::jsonb,1,'$a = F/m = 10/2 = 5$ m/s².','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:dynamics:1','dynamics','MCQ',1,'','The two forces in Newton’s third law act on:','["The same body","Different bodies","Only bodies at rest","Only moving bodies"]'::jsonb,1,'They act on two different bodies, so they never cancel each other.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:dynamics:2','dynamics','MCQ',1,'','A 20 g bullet at 400 m/s stops inside a 1.98 kg block at rest. Their common velocity is:','["2 m/s","4 m/s","8 m/s","40 m/s"]'::jsonb,1,'$0.02 \times 400 = 2 \times v$, so $v = 4$ m/s.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:work:0','work-energy-and-power','MCQ',1,'','A body’s speed doubles. Its kinetic energy becomes:','["The same","Twice as large","Four times as large","Eight times as large"]'::jsonb,2,'Kinetic energy depends on $v^2$, and $2^2 = 4$.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:work:1','work-energy-and-power','MCQ',1,'','A 60 kg student climbs 3 m of stairs in 6 s. Take g = 10 m/s². The useful power is:','["30 W","180 W","300 W","1800 W"]'::jsonb,2,'$P = mgh/t = 60 \times 10 \times 3 / 6 = 300$ W.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:work:2','work-energy-and-power','MCQ',1,'','The work done by the centripetal force in uniform circular motion is:','["Positive","Negative","Zero","Equal to the kinetic energy"]'::jsonb,2,'The force is always at right angles to the motion, so it does no work.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circular:0','circular-motion','MCQ',1,'','The speed of a body moving in a circle doubles. The centripetal force becomes:','["Half","The same","Twice as large","Four times as large"]'::jsonb,3,'$F = mv^2/r$, so doubling $v$ makes $F$ four times as large.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circular:1','circular-motion','MCQ',1,'','In uniform circular motion the acceleration points:','["Along the motion","Towards the centre","Away from the centre","Nowhere, it is zero"]'::jsonb,1,'Only the direction of velocity changes, and that change is towards the centre.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circular:2','circular-motion','MCQ',1,'','A wheel turns once every 2 s. Its angular velocity is:','["π/2 rad/s","π rad/s","2π rad/s","4π rad/s"]'::jsonb,1,'$\omega = 2\pi/T = 2\pi/2 = \pi$ rad/s.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:shm:0','simple-harmonic-motion','MCQ',1,'','A pendulum is made four times as long. Its period becomes:','["Half","The same","Twice as long","Four times as long"]'::jsonb,2,'$T$ depends on the square root of length, and $\sqrt4 = 2$.','published',100,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:shm:1','simple-harmonic-motion','MCQ',1,'','At the middle of simple harmonic motion:','["Speed and acceleration are both greatest","Speed is greatest and acceleration is zero","Speed is zero and acceleration is greatest","Both are zero"]'::jsonb,1,'Displacement is zero there, so acceleration is zero and the body is moving fastest.','published',101,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:shm:2','simple-harmonic-motion','MCQ',1,'','The mass of a pendulum bob is doubled. Its period:','["Halves","Stays the same","Doubles","Becomes four times as long"]'::jsonb,1,'Mass does not appear in $T = 2\pi\sqrt{l/g}$.','published',102,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:thermo:0','first-law-of-thermodynamics','MCQ',1,'','A gas takes in 500 J of heat and does 200 J of work. Its internal energy changes by:','["−300 J","+200 J","+300 J","+700 J"]'::jsonb,2,'$\Delta U = \Delta Q - \Delta W = 500 - 200 = 300$ J.','published',100,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:thermo:1','first-law-of-thermodynamics','MCQ',1,'','In an adiabatic process:','["Temperature stays constant","Pressure stays constant","No heat enters or leaves","No work is done"]'::jsonb,2,'Adiabatic means no heat is exchanged with the surroundings.','published',101,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:thermo:2','first-law-of-thermodynamics','MCQ',1,'','An ideal gas expands at constant temperature. Its internal energy:','["Rises","Falls","Stays the same","Becomes zero"]'::jsonb,2,'For an ideal gas, internal energy depends only on temperature.','published',102,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:heat:0','transfer-of-heat','MCQ',1,'','The thickness of a wall is doubled. The rate of heat flow through it becomes:','["A quarter","Half","Twice","Four times"]'::jsonb,1,'The rate is inversely proportional to thickness.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:heat:1','transfer-of-heat','MCQ',1,'','Heat from the Sun reaches the Earth by:','["Conduction","Convection","Radiation","All three"]'::jsonb,2,'Only radiation can cross empty space.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:heat:2','transfer-of-heat','MCQ',1,'','Metals conduct heat well mainly because of their:','["High density","Free electrons","Shiny surface","High melting point"]'::jsonb,1,'Free electrons carry energy quickly through the metal.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:waves:0','wave-motion','MCQ',1,'','Sound travels at 340 m/s. The wavelength of a 170 Hz note is:','["0.5 m","2 m","170 m","510 m"]'::jsonb,1,'$\lambda = v/f = 340/170 = 2$ m.','published',100,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:waves:1','wave-motion','MCQ',1,'','Sound waves in air are:','["Transverse","Longitudinal","Electromagnetic","Stationary"]'::jsonb,1,'Air moves back and forth along the direction the sound travels.','published',101,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:waves:2','wave-motion','MCQ',1,'','In a stationary wave, the distance from a node to the next antinode is:','["λ/4","λ/2","λ","2λ"]'::jsonb,0,'Nodes are $\lambda/2$ apart, and the antinode is halfway between them.','published',102,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circuits:0','dc-circuits','MCQ',1,'','Two 6 Ω resistors are joined in parallel. Their total resistance is:','["3 Ω","6 Ω","12 Ω","36 Ω"]'::jsonb,0,'Two equal resistors in parallel give half of one of them.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circuits:1','dc-circuits','MCQ',1,'','A 12 V battery is connected across a 4 Ω resistor. The current is:','["0.33 A","3 A","8 A","48 A"]'::jsonb,1,'$I = V/R = 12/4 = 3$ A.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:circuits:2','dc-circuits','MCQ',1,'','Kirchhoff’s junction rule follows from conservation of:','["Energy","Charge","Momentum","Mass"]'::jsonb,1,'The charge arriving at a junction each second must also leave it.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:lenses:0','lenses','MCQ',1,'','A convex lens has a focal length of 20 cm. Its power is:','["+0.05 D","+0.2 D","+5 D","+20 D"]'::jsonb,2,'$P = 1/0.20\text{ m} = +5$ D.','published',100,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:lenses:1','lenses','MCQ',1,'','An object is at twice the focal length of a convex lens. The image is:','["Real and the same size","Virtual and larger","Real and larger","Virtual and smaller"]'::jsonb,0,'It forms at $2f$ on the other side: real, inverted and the same size.','published',101,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:lenses:2','lenses','MCQ',1,'','A concave lens forms an image of a real object that is always:','["Real and inverted","Virtual and smaller","Virtual and larger","Real and smaller"]'::jsonb,1,'The rays spread out, so the image is virtual, upright and smaller.','published',102,11,true,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:semiconductors:0','semiconductors-and-the-p-n-junction','MCQ',1,'','The majority carriers in an n-type semiconductor are:','["Holes","Electrons","Protons","Positive ions"]'::jsonb,1,'Donor atoms give extra electrons.','published',100,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:semiconductors:1','semiconductors-and-the-p-n-junction','MCQ',1,'','When a p-n junction is forward biased, its depletion layer:','["Gets narrower","Gets wider","Stays the same","Moves to the n side"]'::jsonb,0,'The battery pushes carriers towards the junction, which narrows the layer.','published',101,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('topic:semiconductors:2','semiconductors-and-the-p-n-junction','MCQ',1,'','When a pure semiconductor is heated, its resistance:','["Rises","Falls","Stays the same","Becomes infinite"]'::jsonb,1,'Heating frees more charge carriers, so current flows more easily.','published',102,12,true,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:0',null,'MCQ',1,'','The dimensions of force are:','["[MLT⁻¹]","[MLT⁻²]","[ML²T⁻²]","[ML⁻¹T⁻²]"]'::jsonb,1,'','published',0,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:1',null,'MCQ',1,'','Two equal vectors have a resultant equal in size to each of them. The angle between them is:','["60°","90°","120°","180°"]'::jsonb,2,'','published',1,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:2',null,'MCQ',1,'','At the top of its path, a projectile’s velocity is:','["Zero","Horizontal","Vertical","Equal to its launch velocity"]'::jsonb,1,'','published',2,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:3',null,'MCQ',1,'','A net force of 10 N acts on a 2 kg body. Its acceleration is:','["0.2 m/s²","5 m/s²","12 m/s²","20 m/s²"]'::jsonb,1,'','published',3,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:4',null,'MCQ',1,'','A body’s speed doubles. Its kinetic energy becomes:','["The same","Twice as large","Four times as large","Eight times as large"]'::jsonb,2,'','published',4,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:5',null,'MCQ',1,'','At a height equal to the Earth’s radius, the acceleration due to gravity is:','["g/4","g/2","g","2g"]'::jsonb,0,'','published',5,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:6',null,'MCQ',1,'','The thickness of a slab is doubled. The rate of heat flow becomes:','["A quarter","Half","Twice","Four times"]'::jsonb,1,'','published',6,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:7',null,'MCQ',1,'','The power of a convex lens of focal length 20 cm is:','["+0.05 D","+0.2 D","+5 D","+20 D"]'::jsonb,2,'','published',7,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:8',null,'MCQ',1,'','The critical angle for a medium of refractive index 2, in air, is:','["30°","45°","60°","90°"]'::jsonb,0,'','published',8,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:9',null,'MCQ',1,'','Two 6 Ω resistors in parallel have a total resistance of:','["3 Ω","6 Ω","12 Ω","36 Ω"]'::jsonb,0,'','published',9,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:0:10',null,'MCQ',1,'','The energy released in nuclear fusion comes from:','["Chemical bonds","Loss of mass","Electron jumps","Friction"]'::jsonb,1,'','published',10,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:0',null,'Short',5,'','**a)** State the triangle law of vector addition. **[1]**

**b)** Forces of 5 N and 12 N act at right angles. Find the size and direction of the resultant. **[2]**

**c)** Can the resultant of two vectors be smaller than either one? Explain. **[2]**','[]'::jsonb,null,'','published',0,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:1',null,'Short',5,'','**a)** Define a projectile. **[1]**

**b)** Show that the path of a projectile fired at an angle to the horizontal is a parabola. **[4]**','[]'::jsonb,null,'','published',1,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:2',null,'Short',5,'','**a)** State the principle of conservation of linear momentum. **[1]**

**b)** A 20 g bullet at 400 m/s hits a 1.98 kg block at rest on a smooth table and stays inside it. Find their common velocity. **[2]**

**c)** What fraction of the kinetic energy is lost? **[2]**','[]'::jsonb,null,'','published',2,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:3',null,'Short',5,'','**a)** State Newton’s law of gravitation. **[1]**

**b)** Derive an expression for the variation of g with height. **[2]**

**c)** At what height is g one quarter of its value at the surface? Take the Earth’s radius as 6400 km. **[2]**','[]'::jsonb,null,'','published',3,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:4',null,'Short',5,'','**a)** Define thermal conductivity. **[1]**

**b)** A 2 m² window is 4 mm thick, with surfaces at 20 °C and 10 °C. Find the rate of heat loss if k = 0.8 W/m K. **[2]**

**c)** Why are two thin panes with air between them better than one thick pane? **[2]**','[]'::jsonb,null,'','published',4,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:5',null,'Short',5,'','**a)** Define the power of a lens. **[1]**

**b)** An object is 30 cm from a convex lens of focal length 20 cm. Find the position and magnification of the image. **[4]**','[]'::jsonb,null,'','published',5,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:6',null,'Short',5,'','**a)** State Coulomb’s law. **[1]**

**b)** Find the force between charges of 2 μC and 3 μC that are 30 cm apart in air. **[2]**

**c)** What happens to the force if the gap is filled with a medium of relative permittivity 2? **[2]**','[]'::jsonb,null,'','published',6,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:1:7',null,'Short',5,'','**a)** What is meant by mass defect? **[1]**

**b)** Define binding energy per nucleon and sketch how it changes with mass number. **[2]**

**c)** Use your sketch to explain why fission releases energy. **[2]**','[]'::jsonb,null,'','published',7,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:2:0',null,'Long',8,'','**a)** State the work-energy theorem and prove it for a constant force. **[3]**

**b)** Show that the total mechanical energy of a freely falling body is conserved. **[3]**

**c)** A 2 kg body falls from 20 m. Find its speed just before it lands. Take g = 10 m/s². **[2]**','[]'::jsonb,null,'','published',0,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:2:1',null,'Long',8,'','**a)** Derive the lens maker’s formula, with a ray diagram. **[5]**

**b)** A thin lens of refractive index 1.5 has surfaces of radius 20 cm, both convex. Find its focal length. **[3]**','[]'::jsonb,null,'','published',1,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-11:2:2',null,'Long',8,'','**a)** Derive an expression for the capacitance of a parallel plate capacitor. **[3]**

**b)** Find the total capacitance when three capacitors are joined in series. **[3]**

**c)** Two capacitors of 3 μF and 6 μF are in series across 12 V. Find the charge on each. **[2]**','[]'::jsonb,null,'','published',2,11,false,'neb-11')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:0',null,'MCQ',1,'','The rotational equivalent of mass is:','["Torque","Moment of inertia","Angular momentum","Angular velocity"]'::jsonb,1,'','published',0,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:1',null,'MCQ',1,'','A pendulum is made four times as long. Its period becomes:','["Half","The same","Twice as long","Four times as long"]'::jsonb,2,'','published',1,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:2',null,'MCQ',1,'','The upthrust on a floating body equals:','["Its volume","Its own weight","Half its weight","Zero"]'::jsonb,1,'','published',2,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:3',null,'MCQ',1,'','A gas takes in 500 J of heat and does 200 J of work. Its internal energy changes by:','["−300 J","+200 J","+300 J","+700 J"]'::jsonb,2,'','published',3,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:4',null,'MCQ',1,'','The distance from a node to the next antinode is:','["λ/4","λ/2","λ","2λ"]'::jsonb,0,'','published',4,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:5',null,'MCQ',1,'','The fundamental frequency of a closed pipe of length l is:','["v/l","v/2l","v/4l","4v/l"]'::jsonb,2,'','published',5,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:6',null,'MCQ',1,'','Interference of light shows that light behaves as:','["A particle","A wave","A solid","An electric charge"]'::jsonb,1,'','published',6,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:7',null,'MCQ',1,'','A charge moves parallel to a magnetic field. The magnetic force on it is:','["Greatest","Zero","Equal to qE","Equal to qvB"]'::jsonb,1,'','published',7,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:8',null,'MCQ',1,'','The peak of an AC supply of rms value 220 V is about:','["156 V","220 V","311 V","440 V"]'::jsonb,2,'','published',8,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:9',null,'MCQ',1,'','In the photoelectric effect, brighter light of the same frequency gives:','["Faster electrons","More electrons","A larger work function","No change"]'::jsonb,1,'','published',9,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:0:10',null,'MCQ',1,'','The majority carriers in an n-type semiconductor are:','["Holes","Electrons","Protons","Positive ions"]'::jsonb,1,'','published',10,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:0',null,'Short',5,'','**a)** Define torque. **[1]**

**b)** Derive the relation between torque and moment of inertia. **[2]**

**c)** A torque of 10 N m acts on a wheel of moment of inertia 2 kg m² at rest. Find its angular velocity after 3 s. **[2]**','[]'::jsonb,null,'','published',0,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:1',null,'Short',5,'','**a)** Define simple harmonic motion. **[1]**

**b)** Show that a simple pendulum moves with simple harmonic motion for small swings. **[3]**

**c)** Find the length of a pendulum with a period of 2 s. Take g = 9.8 m/s². **[1]**','[]'::jsonb,null,'','published',1,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:2',null,'Short',5,'','**a)** State Archimedes’ principle. **[1]**

**b)** Ice of density 900 kg/m³ floats in water of density 1000 kg/m³. What fraction is under water? **[2]**

**c)** What happens to the water level in a glass when floating ice melts? Explain. **[2]**','[]'::jsonb,null,'','published',2,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:3',null,'Short',5,'','**a)** State the first law of thermodynamics. **[1]**

**b)** Show that Cp − Cv = R for one mole of an ideal gas. **[4]**','[]'::jsonb,null,'','published',3,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:4',null,'Short',5,'','**a)** What is a stationary wave? **[1]**

**b)** Show that a closed pipe gives only odd harmonics. **[2]**

**c)** Find the fundamental frequency of a 25 cm closed pipe. Take the speed of sound as 340 m/s. **[2]**','[]'::jsonb,null,'','published',4,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:5',null,'Short',5,'','**a)** State Biot and Savart’s law. **[1]**

**b)** Use it to find the magnetic field at the centre of a circular coil. **[2]**

**c)** A coil of 100 turns and radius 10 cm carries 2 A. Find the field at its centre. **[2]**','[]'::jsonb,null,'','published',5,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:6',null,'Short',5,'','**a)** What is the work function of a metal? **[1]**

**b)** Write Einstein’s photoelectric equation and explain each term. **[2]**

**c)** The work function of a metal is 2 eV. Find its threshold frequency. **[2]**','[]'::jsonb,null,'','published',6,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:1:7',null,'Short',5,'','**a)** Explain how a depletion layer forms in a p-n junction. **[2]**

**b)** Draw the forward and reverse characteristics of a junction diode. **[2]**

**c)** What is rectification? **[1]**','[]'::jsonb,null,'','published',7,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:2:0',null,'Long',8,'','**a)** Describe Young’s double slit experiment and derive the fringe width. **[5]**

**b)** Slits 0.5 mm apart are lit by light of wavelength 600 nm. Find the fringe width on a screen 1 m away. **[3]**','[]'::jsonb,null,'','published',0,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:2:1',null,'Long',8,'','**a)** Derive the impedance of a series LCR circuit using a phasor diagram. **[5]**

**b)** What is resonance, and what is the impedance at resonance? **[3]**','[]'::jsonb,null,'','published',1,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:neb-12:2:2',null,'Long',8,'','**a)** State Bohr’s postulates. **[3]**

**b)** Derive the energy of an electron in the nth orbit of hydrogen. **[5]**','[]'::jsonb,null,'','published',2,12,false,'neb-12')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:0',null,'MCQ',1,'','Which is an SI base unit?','["newton","joule","ampere","volt"]'::jsonb,2,'','published',0,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:1',null,'MCQ',1,'','A car speeds up steadily from rest to 12 m/s in 4 s, then keeps that speed for 4 s. How far does it travel?','["48 m","72 m","84 m","96 m"]'::jsonb,1,'','published',1,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:2',null,'MCQ',1,'','A 0.50 kg ball hits a wall at 6.0 m/s and rebounds straight back at 4.0 m/s. What is the size of its change in momentum?','["1.0 N s","2.0 N s","3.0 N s","5.0 N s"]'::jsonb,3,'','published',2,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:3',null,'MCQ',1,'','Water has a density of 1000 kg/m³. What is the pressure due to 5.0 m of water? Take g = 9.81 m/s².','["4.9 kPa","49 kPa","490 kPa","4.9 MPa"]'::jsonb,1,'','published',3,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:4',null,'MCQ',1,'','A motor lifts a 20 kg load 5.0 m in 10 s. What is its useful power? Take g = 9.81 m/s².','["10 W","98 W","980 W","9.8 kW"]'::jsonb,1,'','published',4,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:5',null,'MCQ',1,'','A wire stretches 2.0 mm under 40 N, obeying Hooke’s law. What is the elastic potential energy stored?','["0.040 J","0.080 J","40 J","80 J"]'::jsonb,0,'','published',5,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:6',null,'MCQ',1,'','A wave has a frequency of 50 Hz and a speed of 300 m/s. What is its wavelength?','["0.17 m","6.0 m","250 m","15 000 m"]'::jsonb,1,'','published',6,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:7',null,'MCQ',1,'','The distance between neighbouring nodes in a stationary wave is 0.30 m. What is the wavelength?','["0.15 m","0.30 m","0.60 m","1.2 m"]'::jsonb,2,'','published',7,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:8',null,'MCQ',1,'','A cell of e.m.f. 1.5 V and internal resistance 0.50 Ω is connected to a 2.5 Ω resistor. What is the current?','["0.50 A","0.60 A","3.0 A","4.5 A"]'::jsonb,0,'','published',8,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:cie-p1:0:9',null,'MCQ',1,'','What is the quark composition of a proton?','["up, up, up","up, up, down","up, down, down","down, down, down"]'::jsonb,1,'','published',9,12,false,'a-level')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:0',null,'Long',6,'','State Newton’s laws of motion and prove the principle of conservation of linear momentum.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:1',null,'Long',6,'','What is simple harmonic motion? Show that a simple pendulum moves with it, and find its time period.','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:2',null,'Long',6,'','Derive the orbital velocity and time period of a satellite.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:3',null,'Long',6,'','Show that Cp − Cv = R for one mole of an ideal gas. Why is Cp greater than Cv?','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:4',null,'Long',6,'','Derive the lens maker’s formula.','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:0:5',null,'Long',6,'','Describe the hysteresis of a magnetic material, with a diagram.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:0',null,'Short',3,'','Check that v² = u² + 2as is dimensionally correct.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:1',null,'Short',3,'','Why is a curved road banked?','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:2',null,'Short',3,'','Distinguish between conduction and convection.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:3',null,'Short',3,'','Define dew point and relative humidity.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:4',null,'Short',3,'','What are the conditions for total internal reflection?','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:1:5',null,'Short',3,'','Define the angle of dip and the angle of declination.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:0',null,'Long',6,'','A ball is kicked at 20 m/s at 30° to the ground. Find its time of flight, greatest height and range. Take g = 10 m/s².','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:1',null,'Long',6,'','A 1000 kg car rounds a flat bend of radius 50 m at 10 m/s. Find the friction force needed and the smallest coefficient of friction. Take g = 10 m/s².','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:2',null,'Long',6,'','A 2 m² window is 4 mm thick, with surfaces at 20 °C and 10 °C. Find the heat lost in one hour if k = 0.8 W/m K.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:3',null,'Long',6,'','How much heat turns 100 g of ice at 0 °C into water at 20 °C? Take the latent heat as 336 000 J/kg and the specific heat of water as 4200 J/kg K.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:4',null,'Long',6,'','An object is 30 cm from a convex lens of focal length 20 cm. Find the position, nature and magnification of the image.','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:5',null,'Long',6,'','A flywheel of moment of inertia 5 kg m² speeds up from rest to 20 rad/s in 4 s. Find the torque and its final kinetic energy.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:6',null,'Long',6,'','A gas fills 2 litres at 27 °C. Find its volume at 127 °C if the pressure does not change.','[]'::jsonb,null,'','published',6,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-1:2:7',null,'Long',6,'','A prism has an angle of 60° and a minimum deviation of 30°. Find its refractive index.','[]'::jsonb,null,'','published',7,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:0',null,'Long',6,'','Define electric potential and derive it for a point charge.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:1',null,'Long',6,'','What is a Wheatstone bridge? Find its balance condition using Kirchhoff’s laws.','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:2',null,'Long',6,'','Derive the magnetic field along the axis of a circular coil.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:3',null,'Long',6,'','Explain Laplace’s correction to Newton’s formula for the speed of sound.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:4',null,'Long',6,'','State Bohr’s postulates and derive the radius of the nth orbit.','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:0:5',null,'Long',6,'','Explain how a full wave rectifier works, with a circuit diagram.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:0',null,'Short',3,'','State Coulomb’s law and define one coulomb.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:1',null,'Short',3,'','Define the rms value of an alternating current.','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:2',null,'Short',3,'','Distinguish between progressive and stationary waves.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:3',null,'Short',3,'','What is surface tension? Give one everyday example.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:4',null,'Short',3,'','State Hooke’s law and define Young’s modulus.','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:1:5',null,'Short',3,'','Distinguish between nuclear fission and fusion.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:0',null,'Long',6,'','Find the force between charges of 2 μC and 3 μC that are 30 cm apart in air.','[]'::jsonb,null,'','published',0,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:1',null,'Long',6,'','Capacitors of 3 μF and 6 μF are in series across 12 V. Find the charge on each and the voltage across each.','[]'::jsonb,null,'','published',1,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:2',null,'Long',6,'','A cell of e.m.f. 1.5 V and internal resistance 0.5 Ω drives a 2.5 Ω resistor. Find the current and the terminal voltage.','[]'::jsonb,null,'','published',2,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:3',null,'Long',6,'','A coil of 100 turns and radius 10 cm carries 2 A. Find the magnetic field at its centre.','[]'::jsonb,null,'','published',3,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:4',null,'Long',6,'','A steel wire 2 m long and 1 mm² in area is stretched by 100 N. Find its extension. Take Young’s modulus as 2 × 10¹¹ N/m².','[]'::jsonb,null,'','published',4,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:5',null,'Long',6,'','A 25 cm closed pipe is sounded where sound travels at 340 m/s. Find its first two frequencies.','[]'::jsonb,null,'','published',5,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:6',null,'Long',6,'','Slits 0.5 mm apart are lit by 600 nm light. Find the fringe width 1 m away.','[]'::jsonb,null,'','published',6,12,false,'ctevt')
on conflict (seed_key) do nothing;
insert into public.questions (seed_key,note_slug,type,marks,title,question,options,correct_index,solution,status,sort_order,grade,in_practice,course)
values ('paper:ctevt-2:2:7',null,'Long',6,'','A radioactive sample has a half-life of 5 days. What fraction is left after 20 days?','[]'::jsonb,null,'','published',7,12,false,'ctevt')
on conflict (seed_key) do nothing;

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

insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values ('best-launch-angle','Why 45° isn’t always the best angle','Throw from a height and the rule you memorised stops working. Here’s what changes.','You’ve learned that a ball goes furthest when you launch it at 45°. That’s true only when it lands at the height it left from.

## Start higher and the ball stays in the air longer anyway

When you throw from shoulder height or a rooftop, the extra drop gives the ball more time. You no longer need to throw as steeply, so a flatter launch with more horizontal speed wins.

$$\tan^2\theta = \frac{u^2}{u^2 + 2gh}$$

At 10 m/s from a height of 2 m, the best angle is about 40°. Try it with your own numbers in the [projectile experiment](/lab/projectile).',null,'published','2026-12-01T06:00:00Z')
on conflict (slug) do nothing;

insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values ('full-mark-derivations','How to write a derivation that earns full marks','Examiners give marks for steps. Show them in the right order.','A derivation is marked step by step, so a correct last line on its own earns very little.

## Start with a labelled diagram

Draw it large and mark every symbol you are going to use. If a symbol appears in your working, it should be on the diagram or defined in a sentence.

## Say which law you are using

Write its name before the first equation. One short line is enough.

## Finish with what the result means

Underline the final equation, then say in a few words what it depends on.',null,'published','2026-12-05T06:00:00Z')
on conflict (slug) do nothing;

insert into public.posts (slug,title,excerpt,body,cover_url,status,published_at)
values ('pressure-cooker-in-the-hills','Why a pressure cooker matters more in the hills','Water boils before it reaches 100 °C up there, and your dal notices.','Water boils when its vapour pressure equals the air pressure around it. The higher you live, the lower the air pressure, so water boils at a lower temperature.

## Cooler boiling water cooks slowly

Once water is boiling in an open pot, more flame does not make it hotter. It only boils away faster.

## What the cooker changes

The sealed lid traps steam, the pressure rises, and the boiling point rises with it. The food sits in much hotter water and cooks sooner.',null,'published','2026-12-10T06:00:00Z')
on conflict (slug) do nothing;

do $plans$ begin if (select count(*) from public.plans) = 0 then
insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values ('one_to_one','One-to-one session','A private online session on any physics topic or doubt you choose.',1000,'per hour','["Any Class 11 or 12 topic","Solve your own doubts and questions","Google Meet or Zoom","Pick a time that suits you"]'::jsonb,0,false,'published',1);
insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values ('online_class','Online class — monthly','Live group classes covering the NEB syllabus chapter by chapter.',2500,'per month','["Live classes every week","All premium videos and mock tests","Doubt-clearing sessions","Notes and practice sets"]'::jsonb,30,true,'published',2);
insert into public.plans (kind,title,description,price_npr,price_label,features,premium_days,highlight,status,sort_order)
values ('premium','Premium self-study','Unlock every premium video lesson and mock test for one month.',500,'per month','["All premium video lessons","All premium mock tests with ranking","Study at your own pace"]'::jsonb,30,false,'published',3);
end if; end $plans$;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('modern-physics-quick-test','Modern Physics — quick test','Six MCQs from Electrons & Photons, Bohr atom, X-rays, Radioactivity, Semiconductors and Thermodynamics.',12,10,0,true,'published',1,'neb-12','[]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, position)
select t.id, x.id, x.sort_order from public.mock_tests t, public.questions x
where t.slug = 'modern-physics-quick-test' and x.type = 'MCQ' and x.seed_key is null
  and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('neb-11-mock-test','Grade 11 Physics mock test','75 marks in 3 hours, in the real exam format. MCQs are marked straight away; your teacher marks the written answers.',11,180,0,true,'published',10,'neb-11','[{"name":"Group A","sub":"Multiple choice, 11 × 1 = 11"},{"name":"Group B","sub":"Short answer, 8 × 5 = 40"},{"name":"Group C","sub":"Long answer, 3 × 8 = 24"}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:neb-11:0:0',0,1),('paper:neb-11:0:1',0,2),('paper:neb-11:0:2',0,3),('paper:neb-11:0:3',0,4),('paper:neb-11:0:4',0,5),('paper:neb-11:0:5',0,6),('paper:neb-11:0:6',0,7),('paper:neb-11:0:7',0,8),('paper:neb-11:0:8',0,9),('paper:neb-11:0:9',0,10),('paper:neb-11:0:10',0,11),('paper:neb-11:1:0',1,1),('paper:neb-11:1:1',1,2),('paper:neb-11:1:2',1,3),('paper:neb-11:1:3',1,4),('paper:neb-11:1:4',1,5),('paper:neb-11:1:5',1,6),('paper:neb-11:1:6',1,7),('paper:neb-11:1:7',1,8),('paper:neb-11:2:0',2,1),('paper:neb-11:2:1',2,2),('paper:neb-11:2:2',2,3)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'neb-11-mock-test' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('neb-12-mock-test','Grade 12 Physics mock test','75 marks in 3 hours, in the real exam format. MCQs are marked straight away; your teacher marks the written answers.',12,180,0,true,'published',11,'neb-12','[{"name":"Group A","sub":"Multiple choice, 11 × 1 = 11"},{"name":"Group B","sub":"Short answer, 8 × 5 = 40"},{"name":"Group C","sub":"Long answer, 3 × 8 = 24"}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:neb-12:0:0',0,1),('paper:neb-12:0:1',0,2),('paper:neb-12:0:2',0,3),('paper:neb-12:0:3',0,4),('paper:neb-12:0:4',0,5),('paper:neb-12:0:5',0,6),('paper:neb-12:0:6',0,7),('paper:neb-12:0:7',0,8),('paper:neb-12:0:8',0,9),('paper:neb-12:0:9',0,10),('paper:neb-12:0:10',0,11),('paper:neb-12:1:0',1,1),('paper:neb-12:1:1',1,2),('paper:neb-12:1:2',1,3),('paper:neb-12:1:3',1,4),('paper:neb-12:1:4',1,5),('paper:neb-12:1:5',1,6),('paper:neb-12:1:6',1,7),('paper:neb-12:1:7',1,8),('paper:neb-12:2:0',2,1),('paper:neb-12:2:1',2,2),('paper:neb-12:2:2',2,3)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'neb-12-mock-test' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('as-physics-paper-1-sample','AS Physics 9702, Paper 1 style','A short sample: 10 questions in 19 minutes, the same pace as the real paper’s 40 questions in 75 minutes.',12,19,0,true,'published',12,'a-level','[{"name":"Multiple choice","sub":"10 questions, 1 mark each"}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:cie-p1:0:0',0,1),('paper:cie-p1:0:1',0,2),('paper:cie-p1:0:2',0,3),('paper:cie-p1:0:3',0,4),('paper:cie-p1:0:4',0,5),('paper:cie-p1:0:5',0,6),('paper:cie-p1:0:6',0,7),('paper:cie-p1:0:7',0,8),('paper:cie-p1:0:8',0,9),('paper:cie-p1:0:9',0,10)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'as-physics-paper-1-sample' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('ctevt-1-mock-test','Engineering Physics I mock test','60 marks in 3 hours, in the real exam format. MCQs are marked straight away; your teacher marks the written answers.',12,180,0,true,'published',13,'ctevt','[{"name":"Group A","sub":"Attempt any 4, 4 × 6 = 24","pick":4},{"name":"Group B","sub":"Attempt any 4, 4 × 3 = 12","pick":4},{"name":"Group C","sub":"Numericals. Attempt any 4, 4 × 6 = 24","pick":4}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:ctevt-1:0:0',0,1),('paper:ctevt-1:0:1',0,2),('paper:ctevt-1:0:2',0,3),('paper:ctevt-1:0:3',0,4),('paper:ctevt-1:0:4',0,5),('paper:ctevt-1:0:5',0,6),('paper:ctevt-1:1:0',1,1),('paper:ctevt-1:1:1',1,2),('paper:ctevt-1:1:2',1,3),('paper:ctevt-1:1:3',1,4),('paper:ctevt-1:1:4',1,5),('paper:ctevt-1:1:5',1,6),('paper:ctevt-1:2:0',2,1),('paper:ctevt-1:2:1',2,2),('paper:ctevt-1:2:2',2,3),('paper:ctevt-1:2:3',2,4),('paper:ctevt-1:2:4',2,5),('paper:ctevt-1:2:5',2,6),('paper:ctevt-1:2:6',2,7),('paper:ctevt-1:2:7',2,8)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'ctevt-1-mock-test' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.mock_tests (slug,title,description,grade,duration_minutes,negative_mark,is_free,status,sort_order,course,sections)
values ('ctevt-2-mock-test','Engineering Physics II mock test','60 marks in 3 hours, in the real exam format. MCQs are marked straight away; your teacher marks the written answers.',12,180,0,true,'published',14,'ctevt','[{"name":"Group A","sub":"Attempt any 4, 4 × 6 = 24","pick":4},{"name":"Group B","sub":"Attempt any 4, 4 × 3 = 12","pick":4},{"name":"Group C","sub":"Numericals. Attempt any 4, 4 × 6 = 24","pick":4}]'::jsonb)
on conflict (slug) do nothing;
insert into public.mock_test_questions (test_id, question_id, section, position)
select t.id, x.id, l.section, l.position
from public.mock_tests t
join (values ('paper:ctevt-2:0:0',0,1),('paper:ctevt-2:0:1',0,2),('paper:ctevt-2:0:2',0,3),('paper:ctevt-2:0:3',0,4),('paper:ctevt-2:0:4',0,5),('paper:ctevt-2:0:5',0,6),('paper:ctevt-2:1:0',1,1),('paper:ctevt-2:1:1',1,2),('paper:ctevt-2:1:2',1,3),('paper:ctevt-2:1:3',1,4),('paper:ctevt-2:1:4',1,5),('paper:ctevt-2:1:5',1,6),('paper:ctevt-2:2:0',2,1),('paper:ctevt-2:2:1',2,2),('paper:ctevt-2:2:2',2,3),('paper:ctevt-2:2:3',2,4),('paper:ctevt-2:2:4',2,5),('paper:ctevt-2:2:5',2,6),('paper:ctevt-2:2:6',2,7),('paper:ctevt-2:2:7',2,8)) as l(seed_key, section, position) on true
join public.questions x on x.seed_key = l.seed_key
where t.slug = 'ctevt-2-mock-test' and not exists (select 1 from public.mock_test_questions m where m.test_id = t.id)
on conflict do nothing;

insert into public.solved_questions (seed_key,course,year,label,marks,question,steps,answer,image_url,youtube_url,note_slug,status,sort_order)
values ('neb11-momentum','neb-11','Sample','Momentum',5,'A 20 g bullet moving at 400 m/s hits a 1.98 kg block at rest on a smooth table and stays inside it. Find their common velocity, and the fraction of kinetic energy lost.','[["Use conservation of momentum","No outside force acts along the smooth table, so momentum is the same before and after.","m_1u_1 = (m_1 + m_2)\\,v"],["Put in the values","Change 20 g to 0.02 kg first.","0.02 \\times 400 = 2 \\times v \\;\\Rightarrow\\; v = 4\\ \\text{m/s}"],["Compare the kinetic energies","Before: 1600 J. After: 16 J.","\\dfrac{1600 - 16}{1600} = 0.99"]]'::jsonb,'4 m/s, and 99% of the kinetic energy is lost.','','','dynamics','published',0)
on conflict (seed_key) do nothing;
insert into public.solved_questions (seed_key,course,year,label,marks,question,steps,answer,image_url,youtube_url,note_slug,status,sort_order)
values ('neb12-organ-pipe','neb-12','Sample','Organ pipe',3,'A pipe closed at one end is 25 cm long. Find the frequency of its fundamental note and its first overtone. Take the speed of sound as 340 m/s and ignore the end correction.','[["Find the wavelength","A closed pipe holds a quarter of a wave at its lowest note.","\\lambda = 4l = 4 \\times 0.25 = 1\\ \\text{m}"],["Find the fundamental","Use $v = f\\lambda$.","f = \\dfrac{340}{1} = 340\\ \\text{Hz}"],["Find the first overtone","A closed pipe gives only odd multiples, so the next note is three times the first.","3 \\times 340 = 1020\\ \\text{Hz}"]]'::jsonb,'340 Hz and 1020 Hz.','','','wave-motion','published',1)
on conflict (seed_key) do nothing;
insert into public.solved_questions (seed_key,course,year,label,marks,question,steps,answer,image_url,youtube_url,note_slug,status,sort_order)
values ('ctevt-conduction','ctevt','Sample','Heat conduction',6,'A glass window is 2 m² in area and 4 mm thick. The inside surface is at 20 °C and the outside surface is at 10 °C. Find the heat lost each second. Take k = 0.8 W/m K.','[["Choose the formula","Heat passes through the glass by conduction.","\\dfrac{Q}{t} = \\dfrac{kA(\\theta_1 - \\theta_2)}{x}"],["Put in the values","Change 4 mm to 0.004 m.","\\dfrac{Q}{t} = \\dfrac{0.8 \\times 2 \\times 10}{0.004}"],["Work it out","The answer is in joules per second, or watts.","\\dfrac{Q}{t} = 4000\\ \\text{W}"]]'::jsonb,'4000 J every second.','','','transfer-of-heat','published',2)
on conflict (seed_key) do nothing;

do $live$ begin if (select count(*) from public.live_classes) = 0 then
insert into public.live_classes (day,start_time,minutes,course,topic) values (0,'06:30',60,'neb-11','Vectors');
insert into public.live_classes (day,start_time,minutes,course,topic) values (1,'06:30',60,'neb-12','Wave motion');
insert into public.live_classes (day,start_time,minutes,course,topic) values (2,'06:30',60,'neb-11','Kinematics');
insert into public.live_classes (day,start_time,minutes,course,topic) values (3,'06:30',60,'neb-12','Wave motion');
insert into public.live_classes (day,start_time,minutes,course,topic) values (4,'06:30',60,'neb-11','Kinematics');
insert into public.live_classes (day,start_time,minutes,course,topic) values (5,'06:30',60,'neb-12','Doubt class');
insert into public.live_classes (day,start_time,minutes,course,topic) values (0,'17:00',60,'ctevt','Transfer of heat');
insert into public.live_classes (day,start_time,minutes,course,topic) values (2,'17:00',60,'a-level','Dynamics');
insert into public.live_classes (day,start_time,minutes,course,topic) values (3,'17:00',60,'ctevt','Transfer of heat');
insert into public.live_classes (day,start_time,minutes,course,topic) values (4,'17:00',60,'a-level','Dynamics');
insert into public.live_classes (day,start_time,minutes,course,topic) values (1,'19:00',60,'technical','Electrical circuits');
insert into public.live_classes (day,start_time,minutes,course,topic) values (2,'19:00',60,'a-level','Paper 4 practice');
insert into public.live_classes (day,start_time,minutes,course,topic) values (3,'19:00',60,'technical','Electrical circuits');
insert into public.live_classes (day,start_time,minutes,course,topic) values (5,'19:00',60,'neb-11','MCQ practice');
end if; end $live$;

insert into public.settings (id, value) values (1, '{"site_name":"Manish Poudel Physics","tagline":"NEB, A Level & CTEVT Physics, made clear","hero_title":"Physics makes sense when you see it move.","hero_subtitle":"Notes, video lessons, live classes, mock tests and virtual experiments for NEB Grade 11 & 12, AS & A Level, CTEVT and technical students — every test set in your own exam’s format.","about_title":"About Manish Poudel","about_body":"I teach physics to Class 12 students in Kathmandu. This site collects my notes, worked derivations and practice questions so you can revise at your own pace.\n\nStart with a chapter, work through each derivation step by step, then test yourself in the practice section. Use the lab to see how the equations behave.\n\nThese are selected study resources: always follow your prescribed textbook and the current NEB syllabus for complete coverage.","phone":"","whatsapp":"","email":"","location":"Kathmandu, Nepal","facebook":"","youtube":"","announcement":"","teacher_photo_url":"","teacher_credentials":"Physics teacher · Kathmandu","esewa_id":"","khalti_id":"","bank_details":"","payment_qr_url":"","payment_note":"After paying, upload a screenshot of the payment. Your booking is confirmed once the payment is checked (usually within a few hours).","teacher_name":"Manish Poudel","motto":"Physics for All","booking_times":"Morning: 7:30 AM, 8:30 AM, 9:30 AM\nEvening: 4:00 PM, 6:00 PM, 8:00 PM"}'::jsonb) on conflict (id) do nothing;
update public.settings set value = '{"site_name":"Manish Poudel Physics","tagline":"NEB, A Level & CTEVT Physics, made clear","hero_title":"Physics makes sense when you see it move.","hero_subtitle":"Notes, video lessons, live classes, mock tests and virtual experiments for NEB Grade 11 & 12, AS & A Level, CTEVT and technical students — every test set in your own exam’s format.","about_title":"About Manish Poudel","about_body":"I teach physics to Class 12 students in Kathmandu. This site collects my notes, worked derivations and practice questions so you can revise at your own pace.\n\nStart with a chapter, work through each derivation step by step, then test yourself in the practice section. Use the lab to see how the equations behave.\n\nThese are selected study resources: always follow your prescribed textbook and the current NEB syllabus for complete coverage.","phone":"","whatsapp":"","email":"","location":"Kathmandu, Nepal","facebook":"","youtube":"","announcement":"","teacher_photo_url":"","teacher_credentials":"Physics teacher · Kathmandu","esewa_id":"","khalti_id":"","bank_details":"","payment_qr_url":"","payment_note":"After paying, upload a screenshot of the payment. Your booking is confirmed once the payment is checked (usually within a few hours).","teacher_name":"Manish Poudel","motto":"Physics for All","booking_times":"Morning: 7:30 AM, 8:30 AM, 9:30 AM\nEvening: 4:00 PM, 6:00 PM, 8:00 PM"}'::jsonb || value where id = 1;

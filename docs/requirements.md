# Requirements (field-ripple)

Requirements derived from the current code and tests. The reference numbers come from the Tests section of the README and the output of each test.
The links are declared by name and are not a semantic proof that the requirement holds. The trace in `make check` collects
only the CTest testcases (`tests/ctest/CMakeLists.txt`) whose names carry the IDs below (M61).

### REQ-kink-physics
The sine-Gordon kink (`src/field.c`) follows the analytic solution: rest energy 8, `x = vt`, energy `8γ` conserved to 1e-3,
maximum gradient `2γ` at v = 0, 0.6, 0.9 (Lorentz contraction), small waves with `ω² = k² + 1`, and a push that matches `p/E`.
Covered by: `test_field`.

### REQ-browser-adapter
The browser adapter (`src/observer.c`) matches the terminal version's solver, checks the ranges of samples and input, and gets the push direction, the stop in the finite domain and reset right.
Covered by: `test_observer`.

### REQ-flood-line
The scene order, story numbers, quiet heavy scenes and both choices of the story "The Flood Line" (`src/line.c`) are checked, and the 8 representative bench rows match `docs/narrative/` byte for byte.
Covered by: `test_line`, `story_bench --check`.

### REQ-collisions
The kink–antikink pair and the breather (`src/pair.c`) match Perring–Skyrme, with the phase shift within 5 %, the frequency within 1 %, energy and momentum conserved, and second-order convergence on the grid.
Covered by: `test_pair`.

### REQ-packets
Small Klein–Gordon packets (`src/packet.c` on the unchanged `field_step`) move at the group speed k/ω and their crests at the phase speed ω/k, each within 1 % for k = 0.5, 1 and 2, with v_p v_g = 1 within 1 % and the energy kept within 1 %.
Covered by: `test_packet`.

### REQ-phi4
The φ⁴ kink (`src/phi4.c`): rest energy within 1e-3 of 2√2/3 √λ for four couplings, γE_K, position and energy of moving kinks, and the energy of a kink–antikink collision within 1e-3.
Covered by: `test_phi4`.

### REQ-kdv
KdV solitons (`src/kdv.c`): the speed of a soliton within 1 % of twice its height and its shape within 0.5 % of 2κ²sech² for three κ, mass 4κ and momentum 8κ³/3 within 1e-6, and after a tall soliton overtakes a small one both heights within 0.5 % and the shifts within 0.02 of ±(1/κ) ln((κ₁ + κ₂)/(κ₁ − κ₂)), with mass kept within 1e-10 and momentum within 1e-4.
Covered by: `test_kdv`.

### REQ-maxwell
The independent Yee model (`src/maxwell.c`): vacuum speed 1 and dielectric speed 1/n within 1 %
for indices 1, 1.5 and 2, signed reflected/transmitted electric peaks within 0.005 of
(1-n)/(1+n) and 2/(1+n), and peak-based R+T within 0.01 of 1 before boundary echoes arrive.
Covered by: `test_maxwell`.

### REQ-string
The plucked string (`src/wave.c`): within 1e-4 of d'Alembert's formula for a pluck, a kick and echoes from both clamped ends,
exact within 1e-12 at the Courant number 1, and of second order below it.
Covered by: `test_wave`.

### REQ-quench
Spontaneous symmetry breaking (`src/quench.c`): the growth rate around φ = 0 within 1 %, a wall energy within 1e-3 of 2√2/3 and its tanh profile within 1e-3,
an even number of walls on a ring, and the energy after a quench within 3 % of that number times the wall energy.
Covered by: `test_quench`.

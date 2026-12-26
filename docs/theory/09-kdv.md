# 9. KdV solitons: taller is faster, and a collision only shifts them

The kinks of the earlier pages are steps between two states of a field. The word "soliton" was coined for a different wave: a single hump of water in a shallow channel that keeps its shape, described by the Korteweg–de Vries equation. This page adds that equation. The field is advanced by a separate file, `src/kdv.c`; the sine-Gordon field, the flood line, the collisions, the packets and the φ⁴ model are unchanged. Units: the equation is used in its scaled form, with no parameters left. The statement follows D. J. Korteweg & G. de Vries, "On the change of form of long waves advancing in a rectangular canal, and on a new type of long stationary waves", *Phil. Mag.* 39, 422–443 (1895); N. J. Zabusky & M. D. Kruskal, "Interaction of 'solitons' in a collisionless plasma and the recurrence of initial states", *Phys. Rev. Lett.* 15, 240–243 (1965); C. S. Gardner, J. M. Greene, M. D. Kruskal & R. M. Miura, "Method for solving the Korteweg–de Vries equation", *Phys. Rev. Lett.* 19, 1095–1097 (1967); and P. G. Drazin & R. S. Johnson, *Solitons: an Introduction* (Cambridge University Press, 1989), chapters 2 to 4.

[Back to the index](README.md)

## S37 — KdV: a soliton's speed is twice its height, and two solitons pass through each other

**Statement.** The Korteweg–de Vries equation

$$u_t + 6\,u\,u_x + u_{xxx} = 0$$

has, for every $\kappa > 0$, the solitary wave

$$u(x, t) = 2\kappa^2\,\mathrm{sech}^2\big(\kappa\,(x - 4\kappa^2 t - x_0)\big) ,$$

a hump of height $A = 2\kappa^2$ and width $1/\kappa$ that moves without changing shape at the speed $c = 4\kappa^2 = 2A$: a taller soliton is narrower and faster. Its mass is $\int u\,dx = 4\kappa$ and its momentum $\int \tfrac12u^2\,dx = \tfrac83\kappa^3$.

A tall soliton ($\kappa_1$) that overtakes a small one ($\kappa_2 < \kappa_1$) does not merge with it and does not scatter it. Both come out with their heights, shapes and speeds unchanged; the only trace of the collision is that the tall one is ahead of where it would have been, and the small one behind, by

$$\Delta x_1 = +\frac{1}{\kappa_1}\ln\frac{\kappa_1 + \kappa_2}{\kappa_1 - \kappa_2} ,\qquad \Delta x_2 = -\frac{1}{\kappa_2}\ln\frac{\kappa_1 + \kappa_2}{\kappa_1 - \kappa_2} .$$

The collision is not a sum of the two humps: at its centre, when the two are on top of each other, the field is $2(\kappa_1^2 - \kappa_2^2)$ high, lower than the tall soliton alone. (When the tall one is more than three times as fast as the small one, as in the test below, the two form a single hump at that moment and this is the lowest crest seen.)

**Assumptions and where they break.** The equation itself is an approximation for long waves of small height moving one way in shallow water (and in plasmas and lattices); it drops higher-order dispersion and nonlinearity, wave breaking, friction and waves moving the other way. On an infinite line the mass, the momentum and infinitely many further integrals are conserved, which is what lets solitons survive collisions; with friction or a changing depth they do not. The model's line is periodic, so a soliton that leaves on the right comes back on the left, and the grid is of second order, so each soliton runs slightly slow (0.5 % for $\kappa = 1$ on the test's grid); the shifts are therefore measured against solitons running alone on the same grid.

**Derivation.** Insert $u = f(x - ct)$ into the equation and integrate twice, with $f$ and its derivatives vanishing far away: $\tfrac12f'^2 = \tfrac12cf^2 - f^3$, whose solution is $f = \tfrac12c\,\mathrm{sech}^2(\tfrac12\sqrt c\,\xi)$; with $c = 4\kappa^2$ this is the hump above. For two solitons, Gardner, Greene, Kruskal and Miura's inverse scattering method (or Hirota's substitution $u = 2\,\partial_x^2\ln F$ with $F = 1 + e^{\theta_1} + e^{\theta_2} + \big(\tfrac{\kappa_1 - \kappa_2}{\kappa_1 + \kappa_2}\big)^2e^{\theta_1 + \theta_2}$, $\theta_i = 2\kappa_i(x - 4\kappa_i^2t - x_i)$) gives an exact solution that is the two separate humps long before and long after the collision. Comparing the phases $\theta_i$ of the humps at the two ends gives the shifts: the factor $\big(\tfrac{\kappa_1 - \kappa_2}{\kappa_1 + \kappa_2}\big)^2$ moves each $\theta$ by $2\ln\tfrac{\kappa_1 + \kappa_2}{\kappa_1 - \kappa_2}$, which is the distance above after division by $2\kappa_i$. At the point and time about which the solution is symmetric the same $F$ gives the height $2(\kappa_1^2 - \kappa_2^2)$.

The code uses none of these formulas except to place the humps at the start. It advances the equation with the scheme by which Zabusky and Kruskal found the solitons: on a periodic grid of spacing $\Delta x$,

$$u_j^{n+1} = u_j^{n-1} - \frac{2\Delta t}{\Delta x}\,(u_{j+1} + u_j + u_{j-1})(u_{j+1} - u_{j-1}) - \frac{\Delta t}{\Delta x^3}\,(u_{j+2} - 2u_{j+1} + 2u_{j-1} - u_{j-2}) ,$$

a leapfrog in time with centred differences, in which $u$ in the product is averaged over three points. The scheme conserves the mass exactly and the momentum up to the time stepping, and is stable while $\Delta t\,\big(\tfrac{3\sqrt3}{2\Delta x^3} + \tfrac{6\max|u|}{\Delta x}\big) < 1$; the code takes half of that. The first step, which has no earlier level, is one forward step of the same differences. A crest is located between grid points by the parabola through the highest point and its two neighbours.

![A soliton's speed against its height: the measured speeds of nine solitons (blue) on the line c = 2A (red)](figures/kdv-speed.svg)

![How far the highest crest is ahead of a tall soliton running alone, against time: nothing until t = 3.5, a quick rise while the two overlap, and a steady 1.10 from t = 5.5 on, which is ln 3](figures/kdv-shift.svg)

![The water at t = 0, 4.5 and 10: two separate humps of heights 2 and 0.5, one hump 1.5 high while they overlap, and the same two humps again in the opposite order](figures/kdv-profiles.svg)

**Code.** `kdv_init` (flat water), `kdv_add_soliton` (a hump at a chosen place), `kdv_run` (the Zabusky–Kruskal steps), `kdv_mass`, `kdv_momentum` and `kdv_crest` (the highest crest in a stretch of the line) in `src/kdv.c`; `./field-ripple --kdv` lets a tall soliton overtake a small one.

**Tests.** `test_speed_is_twice_the_height` in `tests/test_kdv.c`: on a grid of 400 points 0.15 apart, solitons with $\kappa$ = 0.5, 0.75 and 1 run for 5 units of time at a speed within 1 % of $4\kappa^2$, keep their height within 0.5 % of $2\kappa^2$ and stay within 0.5 % of their height of $2\kappa^2\mathrm{sech}^2$ centred on the measured crest, and each is faster than the one before. `test_soliton_integrals`: a single soliton on the grid has mass within ${}10^{-6}$ of $4\kappa$ and momentum within ${}10^{-6}$ of $\tfrac83\kappa^3$ for the three $\kappa$. `test_collision_only_shifts_them`: solitons with $\kappa_1 = 1$ at $x = 10$ and $\kappa_2 = 0.5$ at $x = 25$ on 467 points 0.15 apart run for 10 units of time; afterwards the tall one is ahead of the small one, its crest is within 0.02 of $\ln 3$ ahead of a tall soliton run alone on the same grid, the small one's is within 0.02 of $2\ln 3$ behind a small one run alone, both heights are within 0.5 % of their heights when alone, and the lowest crest seen during the collision is within 0.01 of 1.5. `test_mass_and_momentum_hold`: through the collision the mass stays within ${}10^{-10}$ and the momentum within ${}10^{-4}$ of their initial values (relative). `test_rejects_bad_input`: a grid out of range, a $\kappa$ that is not positive, a centre off the line, a soliton added to a running field and a span that is not positive are refused. All comparisons fail on NaN. Measured on $\Delta x = 0.15$: `kdv-speed-0.5` = 0.99871 and `kdv-speed-1` = 3.9817 (0.13 % and 0.46 % slow); `kdv-shape` = 0.16 % of the height; `kdv-mass` and `kdv-momentum` equal $4\kappa$ and $\tfrac83\kappa^3$ to rounding; `kdv-shift-tall` = 1.1045 against $\ln 3$ = 1.0986 and `kdv-shift-small` = −2.1898 against −2.1972; on $\Delta x = 0.1$ they are `kdv-shift-tall-0.1` = 1.1012 and `kdv-shift-small-0.1` = −2.1913; `kdv-lowest` = 1.4956 against 1.5; `kdv-mass-drift` = 7e-16 and `kdv-momentum-drift` = 1.3e-6. The centre of the collision comes at $t = 4.48$, before the $t = 5$ at which the two undisturbed paths would cross, because the tall soliton gains its lead while it passes.

# 12. Choosing a vacuum: spontaneous symmetry breaking and domain walls

[Back to the index](README.md). Independent C11 model; `src/phi4.c` and the other fields are unchanged.
References: T. W. B. Kibble, "Topology of cosmic domains and strings", _J. Phys. A_ 9 (1976) 1387;
T. Vachaspati, _Kinks and Domain Walls_ (Cambridge University Press, 2006), chapters 1 and 6.

## S40 — A symmetric field rolls into one of two vacua, and walls stand where the choices differ

**Statement.** The potential $V(\phi)=\tfrac14(\phi^2-1)^2$ does not distinguish $\phi$ from $-\phi$, but its lowest
points $\phi=\pm1$ do. With a friction $\gamma$ the field obeys

$$\phi_{tt}+\gamma\phi_t=\phi_{xx}+\phi-\phi^3.$$

Around the symmetric point $\phi=0$ a wave $e^{ikx}$ grows as $e^{\sigma t}$ with $\sigma^2+\gamma\sigma=1-k^2$, so every
wave longer than $2\pi$ grows and the smallest seed decides the vacuum. Regions that choose differently are
joined by domain walls with the profile $\tanh(x/\sqrt2)$ and the energy

$$E_W=\int_{-1}^{1}\sqrt{2V}\,d\phi=\frac{2\sqrt2}{3}\approx0.9428.$$

After a quench from a noisy $\phi\approx0$ the energy left is $E_W$ times the number of walls. On a ring that
number is even.

**Assumptions and limits.** One space dimension, a classical field, friction in place of the cooling of a hot
medium; the start is small noise of a fixed-seed generator, not a thermal state, so the density of walls is
that of this start and no prediction. Neighbouring walls attract with a force that falls off as $e^{-\sqrt2d}$ and
annihilate in pairs, so the count falls with time and the energy per wall holds for walls several widths apart.
In one dimension no wall can vanish alone. The wall's rest energy without friction is also the kink of S36.

**Derivation.** Linearising in $\phi$ gives the growth rate. At rest $\phi_{xx}=V'(\phi)$ integrates to
$\tfrac12\phi_x^2=V$, hence $\phi_x=(1-\phi^2)/\sqrt2$, the tanh and the integral above. Multiplying the equation
by $\phi_t$ and integrating gives $dE/dt=-\gamma\int\phi_t^2\,dx\le0$: the field can only lose energy, and it stops at the
lowest state its number of walls allows. The code keeps $\phi_t$ at the half steps,

$$\pi^{k+1/2}=\frac{(1-\tfrac12\gamma\Delta t)\,\pi^{k-1/2}+\Delta t\,F^k}{1+\tfrac12\gamma\Delta t},\qquad\phi^{k+1}=\phi^k+\Delta t\,\pi^{k+1/2},$$

with $F$ the right-hand side on a periodic grid.

![The field at t = 9, small and undecided (orange), and at t = 60, in domains of -1 and +1 (blue)](figures/quench-field.svg)

![Energy in units of one wall (red) falls onto the number of walls (blue) by t = 20](figures/quench-energy.svg)

Early on the field holds much more energy than its walls; friction removes it, and what cannot go is the walls.
Measured: `quench-energy-per-wall` and `quench-one-wall` in [figures/values.md](figures/values.md).

**Code.** `quench_init`, `quench_noise` and `quench_step` (the field), `quench_energy` and `quench_walls` (the
measurements) in `src/quench.c`. `./field-ripple --quench` lets a field choose and draws its walls through time.

**Tests.** `tests/test_quench.c`, with $\Delta x=0.1$ and $\Delta t=0.05$. `test_growth_rate`: for $k$ = 0, 0.5 and 0.8 of the ring and
$\gamma$ = 0.5 and 1 the measured rate is within 1 % of the positive root. `test_vacuum_choice`: a uniform
$\pm10^{-3}$ ends in $\pm1$ within $10^{-9}$, and the two histories are exact mirror images. `test_wall_energy`: a square wave relaxes
to two walls with $E/2$ within $10^{-3}$ of $2\sqrt2/3$ (relative) and a profile within $10^{-3}$ of the tanh.
`test_quench`: eight seeds on a ring of length 400, at $t=60$ every count is even, the energy never rises
between samples, and the energy of all rings together is within 3 % of $E_W$ times all their walls.
`test_invalid_quenches` checks the refusals.

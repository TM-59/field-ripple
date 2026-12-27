# 10. Maxwell: a pulse meeting glass

[Back to the index](README.md). Independent C11 model; existing field models are unchanged.
Reference: John B. Schneider, *Understanding the FDTD Method*,
[chapter 3](https://eecs.wsu.edu/~schneidj/ufdtd/chap3.pdf) (1D Yee updates) and
[chapter 7](https://eecs.wsu.edu/~schneidj/ufdtd/chap7.pdf) (dispersion and dielectric reflection).

## S38 — Maxwell waves and normal-incidence Fresnel reflection

**Statement.** In dimensionless vacuum units $c=\epsilon_0=\mu_0=1$, a transverse plane wave obeys
$\partial_t H_z=-\partial_x E_y$, $\epsilon_r\partial_t E_y=-\partial_x H_z$.
Its speed is $v=1/n$, where $n=\sqrt{\epsilon_r}$ and $\mu_r=1$.
A unit pulse incident from vacuum on glass has signed electric amplitudes
$r=(1-n)/(1+n)$, $t=2/(1+n)$, and energy fractions $R=r^2$, $T=nt^2$, with $R+T=1$.
For $n=1,1.5,2$, the expected $(r,t)$ are $(0,1)$, $(-0.2,0.8)$, $(-1/3,2/3)$.

**Assumptions and limits.** Linear, lossless, nondispersive, nonmagnetic media, normal incidence,
no charges or currents. Glass is an ideal constant index, not a measured optical material.
Electric nodes at or beyond the chosen interface use $\epsilon_r=n^2$; others use 1.
The represented interface lies halfway between the adjacent unlike electric nodes.
Ends clamp E to zero (reflecting conductors); measure separated pulses before end echoes arrive.
The fixed $\Delta t=\Delta x/2$ meets the 1D Courant bound for $n\ge1$.
Short wavelengths have grid dispersion. A Gaussian spans at least two cells and begins six widths
from the boundaries and the dielectric; its tiny remaining tails are truncated.

**Derivation.** Differentiating either Maxwell equation again gives the wave equation with
$v^2=1/\epsilon_r$. Continuity of tangential E and H gives $1+r=t$ and $1-r=nt$,
hence the amplitudes above. Centred differences stagger E at $(j\Delta x,k\Delta t)$ and H at
$((j+1/2)\Delta x,(k-1/2)\Delta t)$:

$$H_j^{k+1/2}=H_j^{k-1/2}-\frac{\Delta t}{\Delta x}(E_{j+1}^{k}-E_j^{k}),$$
$$E_j^{k+1}=E_j^k-\frac{\Delta t}{\epsilon_{r,j}\Delta x}(H_j^{k+1/2}-H_{j-1}^{k+1/2}).$$

```mermaid
flowchart LR
    E0["E at j, time k"] --> H["H at j+1/2, time k+1/2"]
    E1["E at j+1, time k"] --> H
    H --> E2["E at j+1, time k+1"]
    H1["H at j+3/2, time k+1/2"] --> E2
```

**Code.** `maxwell_init`, `maxwell_pulse`, `maxwell_step` in `src/maxwell.c`.
The right-moving Gaussian initializes H at its earlier half time, not at E's time.
Generated numerical profiles and terminal controls are the remaining work in [#116](https://github.com/TM-59/field-ripple/issues/116).

**Tests.** `test_speed_and_fresnel` in `tests/test_maxwell.c`, fixed before implementation:
2001 nodes, $\Delta x=0.1$, interface 100, centre 50, Gaussian width 4.
At time 30, vacuum speed differs from 1 by less than 1%; at time 100, transmitted speed differs
from $1/n$ by less than 1%, signed reflected/transmitted peaks differ from Fresnel by less than
0.005 absolute, and the peak-based $R+T$ differs from 1 by less than 0.01.
All tests reject nonfinite measurements. `test_invalid_inputs` rejects invalid grids and pulses.

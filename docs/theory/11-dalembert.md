# 11. The plucked string

[Back to the index](README.md). Independent C11 model; existing field models are unchanged.
Reference: W. A. Strauss, _Partial Differential Equations: An Introduction_ (2nd ed., Wiley, 2008),
sections 2.1 (d'Alembert's formula) and 3.2 (reflections of waves).

## S39 — d'Alembert: a pluck splits into two halves that travel apart

**Statement.** The displacement of a string with the wave speed $c$, $u_{tt}=c^2u_{xx}$, is the sum of a shape
that moves right and one that moves left, $u(x,t)=F(x-ct)+G(x+ct)$. Released from the shape $\phi(x)$ with
the velocity $\psi(x)$ it is

$$u(x,t)=\tfrac12\left[\phi(x-ct)+\phi(x+ct)\right]+\frac{1}{2c}\int_{x-ct}^{x+ct}\psi(s)\,ds.$$

A string plucked and let go ($\psi=0$) parts into two copies of half the height. On a string of length $L$
clamped at both ends the formula holds with $\phi$ and $\psi$ continued as odd functions of period $2L$: a wave
comes back from an end upside down, and the motion repeats after $2L/c$.

**Assumptions and limits.** Small displacements, uniform tension and density, no stiffness and no friction;
a real string loses its corners and its high tones first. The formula needs no smoothness, the scheme below does:
with $r=c\,\Delta t/\Delta x<1$ short waves lag and a corner grows ripples. With $r=1$ the scheme
moves values from node to node and is exact.

**Derivation.** In $\xi=x-ct$ and $\eta=x+ct$ the equation reads $u_{\xi\eta}=0$, so $u=F(\xi)+G(\eta)$.
$F+G=\phi$ and $c(G'-F')=\psi$ at $t=0$ give the formula. An odd continuation keeps $u=0$ at $x=0$ for all
times, because the two waves cancel there; the period $2L$ does the same at $x=L$. The code advances

$$u_j^{k+1}=2u_j^k-u_j^{k-1}+r^2(u_{j+1}^k-2u_j^k+u_{j-1}^k),$$

started with $u_j^{-1}=\phi_j-\Delta t\,\psi_j+\tfrac{r^2}{2}(\phi_{j+1}-2\phi_j+\phi_{j-1})$, which is of second
order like the scheme. At $r=1$ the update is $u_j^{k+1}=u_{j+1}^k+u_{j-1}^k-u_j^{k-1}$, and any
$F(j-k)+G(j+k)$ solves it.

![The pluck at t = 0 (grey), its two halves at t = 10 (blue), and both upside down after one echo each at t = 30 (red)](figures/string-pluck.svg)

![Error against the Courant number: a quarter on cells of half the size, and none at 1](figures/string-error.svg)

Smaller time steps make the scheme worse, not better: only at $r=1$ do the errors of the time and the space
difference cancel. Measured: `string-error-half` and `string-error-one` in [figures/values.md](figures/values.md).

**Code.** `wave_init`, `wave_release` and `wave_step` (the scheme) and `wave_dalembert` (the formula on the
clamped string) in `src/wave.c`. `./field-ripple --string` plucks a string.

**Tests.** `tests/test_wave.c`; $L=40$, $c=1$, all differences as the largest over the nodes, for shapes of height 1.
`test_pluck_splits`: a Gaussian of width 1.5 released at the middle, $\Delta x=0.02$, $r=0.5$: at $t=10$ within
$10^{-4}$ of two Gaussians of half the height at $x_0\pm10$, written out in the test, whose crests are at
$0.5$ within $10^{-4}$. `test_kick`: the velocity $\psi=e^{-(x-x_0)^2/2w^2}$ gives the difference of two error functions within
$10^{-4}$. `test_reflection`, on $\Delta x=0.01$ and $r=0.8$ because the lag $c\,t\,\Delta x^2(1-r^2)\,|\phi'''|/24$ of the scheme grows with the time: at $t=30$ and after the full period $t=80$ the same pluck is within $10^{-4}$ of
the odd continuation; at $t=40$ the string shows the pluck mirrored about the middle and upside down.
`test_unit_courant_is_exact`: a triangular pluck with $r=1$ is exact within $10^{-12}$ over a period.
`test_second_order`: halving $\Delta x$ divides the error by 4 within 5 %. `test_invalid_strings` checks the refusals.

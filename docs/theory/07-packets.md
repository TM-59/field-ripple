# 7. Klein–Gordon wave packets: phase speed and group speed

S03 checks the Klein–Gordon dispersion relation $\omega^2 = 1 + k^2$ through the frequency of a standing wave. This page follows a travelling packet instead and measures the two speeds the relation implies: the crests run faster than light, the packet itself slower. The packet is prepared and measured by a separate file, `src/packet.c`; it is advanced by the unchanged leapfrog step `field_step` of `src/field.c` at an amplitude small enough that $\sin\phi \approx \phi$ (S03). The kink, the flood line and the collisions are unchanged. Units: $c = 1$, the mass of the small waves 1. The statement follows M. Remoissenet, *Waves Called Solitons*, 3rd ed. (Springer, 1999), ch. 2 (linear dispersive waves), and J. D. Jackson, *Classical Electrodynamics*, 3rd ed. (Wiley, 1999), section 7.8 (phase and group velocity).

[Back to the index](README.md)

## S35 — Phase speed ω/k above 1, group speed k/ω below 1, and their product 1

**Statement.** For the Klein–Gordon equation $\phi_{tt} = \phi_{xx} - \phi$ a carrier of wavenumber $k$ has the frequency $\omega = \sqrt{1 + k^2}$ (S03). Its crests move at the phase speed and a packet of nearby wavenumbers moves at the group speed

$$v_p = \frac{\omega}{k} = \frac{\sqrt{1 + k^2}}{k} > 1,\qquad v_g = \frac{d\omega}{dk} = \frac{k}{\sqrt{1 + k^2}} < 1,\qquad v_p\,v_g = 1 .$$

Energy travels with the packet at $v_g$, never faster than light; the crests outrun the packet, appearing at its back and vanishing at its front.

**Assumptions and where they break.** Small amplitude, so the sine-Gordon term is linear ($A = 10^{-3}$: the nonlinear frequency shift is of order $A^2/16 \approx 6\times10^{-8}$). The packet is wide compared with a wavelength ($k\sigma \gg 1$), so its wavenumbers lie close to $k$; it still spreads slowly because $v_g$ depends on $k$ ($d^2\omega/dk^2 = \omega^{-3}$), which widens it without moving its centre. On the grid the relation is the leapfrog one of S14, $\tfrac{4}{dt^2}\sin^2\tfrac{\omega\,dt}{2} = 1 + \tfrac{4}{dx^2}\sin^2\tfrac{k\,dx}{2}$; for $k\,dx \le 0.1$ the speeds differ from the continuum by less than ${}10^{-3}$.

**Derivation.** A packet $\phi = A\,g(x - x_c)\cos(kx - \omega t)$ with a slowly varying envelope $g$ is a superposition of plane waves with wavenumbers near $k$. Expanding $\omega(k + \delta) = \omega + v_g\delta + O(\delta^2)$, every component carries the common phase $kx - \omega t$ times an envelope that depends on $x - v_g t$ only: the envelope moves at $v_g$, the carrier's crests at $\omega/k$. Differentiating $\omega^2 = 1 + k^2$ gives $\omega\,d\omega/dk = k$, so $v_g = k/\omega$ and $v_p v_g = 1$.

The code starts a right-moving packet $A\,e^{-(x - x_c)^2/(2\sigma^2)}\cos kx$ and sets the leapfrog's previous level to the same packet one step earlier, envelope moved back by $v_g\,dt$ and carrier phase by $\omega\,dt$. It measures the group speed from the centroid of the linearised energy density $\tfrac12(\phi_t^2 + \phi_x^2 + \phi^2)$, and the phase speed from the carrier's phase, $\arg\sum_j \phi_j e^{ikx_j}$, which advances at $\omega$; both are least-squares slopes over the run.

![Measured group speed (blue) on k/ω (red) and measured phase speed (green) on ω/k (purple) for k from 0.25 to 3: one below and one above the speed of light, meeting it only as k grows](figures/packet-speeds.svg)

![A k = 1 packet at t = 0 (blue) and t = 100 (green): its envelope has moved by v_g t = 70.7 (red), while the crests inside it have moved on by v_p t](figures/packet-snapshot.svg)

**Code.** `packet_set` (the right-moving packet and its previous level), `packet_centre` (the energy centroid) and `packet_phase` (the carrier phase) in `src/packet.c`.

**Tests.** `test_speeds_follow_the_dispersion` in `tests/test_packet.c`: for $k$ = 0.5, 1 and 2 on $dx = 0.05$, $dt = 0.025$ the measured group speed and phase speed are within 1 % of $k/\sqrt{1 + k^2}$ and $\sqrt{1 + k^2}/k$, and their product within 1 % of 1 (at least 9 comparisons). `test_packet_keeps_its_energy`: the energy of the packet changes by less than 1 % over the run. `test_rejects_bad_packet`: a non-positive width or wavenumber is refused. All comparisons fail on NaN. Measured over $t = 100$: `packet-vg-k2` = 0.89361 against ${}2/\sqrt5$ = 0.89443 (0.09 % slow) and `packet-vp-k2` = 1.11781 against $\sqrt5/2$ = 1.11803 (0.02 %), `packet-product-k0.5` = 1.00042, `packet-energy` = $-3.2\times10^{-7}$.

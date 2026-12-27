#ifndef MAXWELL_H
#define MAXWELL_H

/* Lossless, nonmagnetic 1D Maxwell field. Dimensionless vacuum c = epsilon = mu = 1.
 * E_y lives at (j dx, t); H_z at ((j + 1/2) dx, t - dt/2). Ends clamp E to zero. */
enum { MAXWELL_POINTS = 2048 };
typedef struct {
    int n;
    double dx, dt, time;
    double e[MAXWELL_POINTS], h[MAXWELL_POINTS], epsilon[MAXWELL_POINTS];
} Maxwell;

/* Vacuum left of interface_x, refractive index >= 1 on its right (mu = 1).
 * dt = dx/2. Returns -1 for invalid parameters, 0 otherwise. */
int maxwell_init(Maxwell *m, int n, double dx, double index, double interface_x);

/* A unit Gaussian E pulse, with H staggered in space AND time for rightward travel.
 * Its centre must be six widths from either end and the dielectric. Width >= 2 dx.
 * Only before stepping. Returns -1 for invalid parameters, 0 otherwise. */
int maxwell_pulse(Maxwell *m, double centre, double width);

/* One Yee step: advance H by Faraday, then E by Ampere. */
void maxwell_step(Maxwell *m);

/* An extremum of the electric field: its signed value and where it is. */
typedef struct {
    double value, at;
} MaxwellPeak;

/* The largest |E| on the nodes from <= x <= to; value 0 at x = from when no node lies there. */
MaxwellPeak maxwell_peak(const Maxwell *m, double from, double to);

#endif

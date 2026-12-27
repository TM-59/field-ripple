#ifndef QUENCH_H
#define QUENCH_H

/* The damped double-well field phi_tt + friction phi_t = phi_xx + phi - phi^3 on a ring
 * (handbook S40). The vacua are -1 and +1. */
enum { QUENCH_POINTS = 4096 };
typedef struct {
    int n;
    double dx, dt, friction, time;
    double phi[QUENCH_POINTS], rate[QUENCH_POINTS]; /* rate is phi_t half a step earlier */
} Quench;

/* phi = 0 at rest, dt = dx / 2. Returns 0, or -1 for fewer than 3 or too many nodes, a dx outside
 * (0, 0.5] or a negative friction. */
int quench_init(Quench *q, int n, double dx, double friction);

/* Independent values in [-size, size) at every node, the same for the same seed. */
void quench_noise(Quench *q, double size, unsigned seed);

void quench_step(Quench *q);

/* Integral of phi_t^2 / 2 + phi_x^2 / 2 + (phi^2 - 1)^2 / 4. */
double quench_energy(const Quench *q);

/* The number of sign changes around the ring. */
int quench_walls(const Quench *q);

#endif

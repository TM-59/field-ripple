#include "quench.h"

#include <math.h>
#include <string.h>

/* Not implemented yet: every field is refused, so every check against theory fails. */
int quench_init(Quench *q, int n, double dx, double friction)
{
    memset(q, 0, sizeof *q);
    q->dt = NAN * n * dx * friction;
    return -1;
}

void quench_noise(Quench *q, double size, unsigned seed) { q->time = NAN * size * seed; }

void quench_step(Quench *q) { q->time += q->dt; }

double quench_energy(const Quench *q) { return NAN * q->dx; }

int quench_walls(const Quench *q) { return -1 - q->n; }

#include "quench.h"

#include <math.h>
#include <stdint.h>
#include <string.h>

int quench_init(Quench *q, int n, double dx, double friction)
{
    if (n < 3 || n > QUENCH_POINTS || !(dx > 0.0) || !(dx <= 0.5) || !(friction >= 0.0) ||
        !isfinite(friction)) {
        return -1;
    }
    memset(q, 0, sizeof *q);
    q->n = n;
    q->dx = dx;
    q->dt = 0.5 * dx;
    q->friction = friction;
    return 0;
}

void quench_noise(Quench *q, double size, unsigned seed)
{
    uint32_t state = seed;
    for (int j = 0; j < q->n; j++) {
        /* splitmix32: neighbouring seeds give unrelated sequences. */
        state += 0x9E3779B9U;
        uint32_t z = state;
        z = (z ^ (z >> 16)) * 0x85EBCA6BU;
        z = (z ^ (z >> 13)) * 0xC2B2AE35U;
        z ^= z >> 16;
        q->phi[j] = size * (2.0 * (z / 4294967296.0) - 1.0);
    }
}

void quench_step(Quench *q)
{
    double keep = 1.0 - 0.5 * q->friction * q->dt, damp = 1.0 + 0.5 * q->friction * q->dt;
    double cells = 1.0 / (q->dx * q->dx);
    double left = q->phi[q->n - 1], first = q->phi[0];
    for (int j = 0; j < q->n; j++) {
        double here = q->phi[j], right = j + 1 < q->n ? q->phi[j + 1] : first;
        double force = (right - 2.0 * here + left) * cells + here - here * here * here;
        q->rate[j] = (keep * q->rate[j] + q->dt * force) / damp;
        q->phi[j] = here + q->dt * q->rate[j];
        left = here;
    }
    q->time += q->dt;
}

double quench_energy(const Quench *q)
{
    double sum = 0.0;
    for (int j = 0; j < q->n; j++) {
        double here = q->phi[j], right = q->phi[j + 1 < q->n ? j + 1 : 0];
        double slope = (right - here) / q->dx, well = here * here - 1.0;
        sum += 0.5 * q->rate[j] * q->rate[j] + 0.5 * slope * slope + 0.25 * well * well;
    }
    return sum * q->dx;
}

int quench_walls(const Quench *q)
{
    int walls = 0;
    for (int j = 0; j < q->n; j++) {
        walls += (q->phi[j] < 0.0) != (q->phi[j + 1 < q->n ? j + 1 : 0] < 0.0);
    }
    return walls;
}

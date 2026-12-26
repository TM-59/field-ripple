/* The phi^4 kink (handbook S36): phi_tt = phi_xx - lambda phi (phi^2 - 1) by leapfrog, its exact
 * moving kink, a kink-antikink pair, the energy and the kink's position. */
#include "phi4.h"

#include <math.h>
#include <stdlib.h>

int phi4_init(Phi4 *f, Grid grid, double lambda)
{
    if (grid.n < 3 || !(grid.dx > 0.0) || !(grid.dt > 0.0) || !(lambda > 0.0)) {
        return -1;
    }
    f->n = grid.n;
    f->x0 = grid.x0;
    f->dx = grid.dx;
    f->dt = grid.dt;
    f->lambda = lambda;
    f->prev = calloc((size_t)grid.n, sizeof *f->prev);
    f->cur = calloc((size_t)grid.n, sizeof *f->cur);
    f->next = calloc((size_t)grid.n, sizeof *f->next);
    if (!f->prev || !f->cur || !f->next) {
        phi4_free(f);
        return -1;
    }
    return 0;
}

void phi4_free(Phi4 *f)
{
    free(f->prev);
    free(f->cur);
    free(f->next);
    f->prev = f->cur = f->next = NULL;
}

/* A moving kink of the given sign at time t: sign tanh(gamma sqrt(lambda/2) (x - centre - v t)). */
static double kink_at(const Phi4 *f, Kink k, double x, double t)
{
    double gamma = 1.0 / sqrt(1.0 - k.v * k.v);
    return k.sign * tanh(gamma * sqrt(0.5 * f->lambda) * (x - k.centre - k.v * t));
}

void phi4_set_kink(Phi4 *f, Kink k)
{
    for (int j = 0; j < f->n; j++) {
        double x = f->x0 + j * f->dx;
        f->cur[j] = kink_at(f, k, x, 0.0);
        f->prev[j] = kink_at(f, k, x, -f->dt);
    }
}

void phi4_set_pair(Phi4 *f, Phi4Pair pair)
{
    Kink k = {-0.5 * pair.separation, pair.speed, 1};
    Kink a = {0.5 * pair.separation, -pair.speed, -1};
    for (int j = 0; j < f->n; j++) {
        double x = f->x0 + j * f->dx;
        f->cur[j] = kink_at(f, k, x, 0.0) + kink_at(f, a, x, 0.0) - 1.0;
        f->prev[j] = kink_at(f, k, x, -f->dt) + kink_at(f, a, x, -f->dt) - 1.0;
    }
}

/* Value at site j with zero-gradient ends. */
static double at(const Phi4 *f, const double *u, int j)
{
    if (j < 0) {
        return u[0];
    }
    if (j >= f->n) {
        return u[f->n - 1];
    }
    return u[j];
}

void phi4_step(Phi4 *f)
{
    double dt2 = f->dt * f->dt, inv = 1.0 / (f->dx * f->dx);
    for (int j = 0; j < f->n; j++) {
        double u = f->cur[j];
        double lap = (at(f, f->cur, j + 1) - 2.0 * u + at(f, f->cur, j - 1)) * inv;
        f->next[j] = 2.0 * u - f->prev[j] + dt2 * (lap - f->lambda * u * (u * u - 1.0));
    }
    double *old = f->prev;
    f->prev = f->cur;
    f->cur = f->next;
    f->next = old;
}

double phi4_energy(const Phi4 *f)
{
    /* the leapfrog's own energy at the half step between prev and cur: kinetic from their
     * difference, gradient and potential averaged over the two levels */
    double e = 0.0;
    for (int j = 0; j < f->n; j++) {
        double u = f->cur[j], p = f->prev[j];
        double ut = (u - p) / f->dt, wu = u * u - 1.0, wp = p * p - 1.0;
        double ux = j + 1 < f->n ? (f->cur[j + 1] - u) / f->dx : 0.0;
        double px = j + 1 < f->n ? (f->prev[j + 1] - p) / f->dx : 0.0;
        e += (0.5 * ut * ut + 0.5 * ux * px + 0.125 * f->lambda * (wu * wu + wp * wp)) * f->dx;
    }
    return e;
}

double phi4_kink_position(const Phi4 *f)
{
    for (int j = 0; j + 1 < f->n; j++) {
        double a = f->cur[j], b = f->cur[j + 1];
        if (a < 0.0 && b >= 0.0) {
            return f->x0 + (j + a / (a - b)) * f->dx;
        }
    }
    return NAN;
}

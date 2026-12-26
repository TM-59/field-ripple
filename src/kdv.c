#include "kdv.h"

#include <math.h>
#include <string.h>

int kdv_init(Kdv *k, int n, double dx)
{
    if (n < 16 || n > KDV_POINTS || !(dx > 0.0) || !isfinite(dx)) {
        return -1;
    }
    memset(k, 0, sizeof *k);
    k->n = n;
    k->dx = dx;
    return 0;
}

int kdv_add_soliton(Kdv *k, double kappa, double centre)
{
    double length = k->n * k->dx;
    if (!(kappa > 0.0) || !isfinite(kappa) || !(centre >= 0.0) || !(centre <= length) ||
        k->time != 0.0 || k->dt != 0.0) {
        return -1;
    }
    for (int j = 0; j < k->n; j++) {
        /* The nearest copy of the soliton on the closed line. */
        double d = j * k->dx - centre;
        d -= length * round(d / length);
        double c = cosh(kappa * d);
        k->now[j] += 2.0 * kappa * kappa / (c * c);
    }
    return 0;
}

/* -(6 u u_x + u_xxx) at point j: Zabusky and Kruskal's differences, with u in the product
 * averaged over three points so that the sum of u^2 changes only through the time stepping. */
static double slope(const Kdv *k, const double *u, int j)
{
    int n = k->n;
    int m2 = (j + n - 2) % n, m1 = (j + n - 1) % n, p1 = (j + 1) % n, p2 = (j + 2) % n;
    double dx = k->dx;
    return -(u[p1] + u[j] + u[m1]) * (u[p1] - u[m1]) / dx -
           (u[p2] - 2.0 * u[p1] + 2.0 * u[m1] - u[m2]) / (2.0 * dx * dx * dx);
}

int kdv_run(Kdv *k, double span)
{
    if (!(span > 0.0) || !isfinite(span) || k->n < 16 || k->n > KDV_POINTS) {
        return -1;
    }
    static _Thread_local double next[KDV_POINTS];
    int n = k->n;
    if (k->dt == 0.0) {
        /* Linear stability of the leapfrog needs dt (3 sqrt 3 / (2 dx^3) + 6 max|u| / dx) < 1. */
        double top = 0.0;
        for (int j = 0; j < n; j++) {
            top = fmax(top, fabs(k->now[j]));
        }
        k->dt = 0.5 / (2.6 / (k->dx * k->dx * k->dx) + 9.0 * top / k->dx);
        /* The first step has no earlier level: one forward step of the same differences. */
        for (int j = 0; j < n; j++) {
            next[j] = k->now[j] + k->dt * slope(k, k->now, j);
        }
        memcpy(k->before, k->now, sizeof(double) * (size_t)n);
        memcpy(k->now, next, sizeof(double) * (size_t)n);
        k->time += k->dt;
        span -= k->dt;
    }
    int steps = (int)ceil(span / k->dt);
    for (int s = 0; s < steps; s++) {
        for (int j = 0; j < n; j++) {
            next[j] = k->before[j] + 2.0 * k->dt * slope(k, k->now, j);
        }
        memcpy(k->before, k->now, sizeof(double) * (size_t)n);
        memcpy(k->now, next, sizeof(double) * (size_t)n);
        k->time += k->dt;
    }
    return 0;
}

double kdv_mass(const Kdv *k)
{
    double sum = 0.0;
    for (int j = 0; j < k->n; j++) {
        sum += k->now[j];
    }
    return sum * k->dx;
}

double kdv_momentum(const Kdv *k)
{
    double sum = 0.0;
    for (int j = 0; j < k->n; j++) {
        sum += 0.5 * k->now[j] * k->now[j];
    }
    return sum * k->dx;
}

int kdv_crest(const Kdv *k, double from, double to, KdvCrest *crest)
{
    int best = -1;
    for (int j = 0; j < k->n; j++) {
        double x = j * k->dx;
        if (x >= from && x <= to && (best < 0 || k->now[j] > k->now[best])) {
            best = j;
        }
    }
    if (best < 0) {
        return -1;
    }
    double left = k->now[(best + k->n - 1) % k->n], mid = k->now[best];
    double right = k->now[(best + 1) % k->n], bend = left - 2.0 * mid + right;
    double shift = bend < 0.0 ? 0.5 * (left - right) / bend : 0.0;
    crest->at = (best + shift) * k->dx;
    crest->height = mid - 0.25 * (left - right) * shift;
    return 0;
}

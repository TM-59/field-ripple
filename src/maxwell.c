#include "maxwell.h"

#include <math.h>
#include <string.h>

int maxwell_init(Maxwell *m, int n, double dx, double index, double interface_x)
{
    if (n < 3 || n > MAXWELL_POINTS || !(dx > 0.0) || !isfinite(dx * n) || !(dx * 0.5 > 0.0) ||
        !(index >= 1.0) || !isfinite(index * index) || !(interface_x > 0.0) ||
        !(interface_x < (n - 1) * dx)) {
        return -1;
    }
    memset(m, 0, sizeof *m);
    m->n = n;
    m->dx = dx;
    m->dt = 0.5 * dx;
    for (int j = 0; j < n; j++) {
        m->epsilon[j] = j * dx < interface_x ? 1.0 : index * index;
    }
    return 0;
}

int maxwell_pulse(Maxwell *m, double centre, double width)
{
    if (m->n < 3 || m->n > MAXWELL_POINTS || m->time != 0.0 || !(width >= 2.0 * m->dx) ||
        !isfinite(width) || !(centre >= 6.0 * width) ||
        !(centre + 6.0 * width <= (m->n - 1) * m->dx)) {
        return -1;
    }
    for (int j = 0; j < m->n; j++) {
        if (m->epsilon[j] != 1.0 && j * m->dx <= centre + 6.0 * width) {
            return -1;
        }
    }
    for (int j = 0; j < m->n; j++) {
        double e = (j * m->dx - centre) / width;
        /* H_z = E_y for rightward travel in vacuum, at x + dx/2 and t = -dt/2. */
        double h = ((j + 0.5) * m->dx + 0.5 * m->dt - centre) / width;
        m->e[j] = exp(-0.5 * e * e);
        m->h[j] = exp(-0.5 * h * h);
    }
    m->e[0] = 0.0;
    m->e[m->n - 1] = 0.0;
    m->h[m->n - 1] = 0.0; /* Not an edge of this grid. */
    return 0;
}

void maxwell_step(Maxwell *m)
{
    double courant = m->dt / m->dx;
    for (int j = 0; j < m->n - 1; j++) {
        m->h[j] -= courant * (m->e[j + 1] - m->e[j]);
    }
    for (int j = 1; j < m->n - 1; j++) {
        m->e[j] -= courant / m->epsilon[j] * (m->h[j] - m->h[j - 1]);
    }
    m->time += m->dt;
}

MaxwellPeak maxwell_peak(const Maxwell *m, double from, double to)
{
    MaxwellPeak best = {0.0, from};
    for (int j = 0; j < m->n; j++) {
        double x = j * m->dx;
        if (x >= from && x <= to && fabs(m->e[j]) > fabs(best.value)) {
            best = (MaxwellPeak){m->e[j], x};
        }
    }
    return best;
}

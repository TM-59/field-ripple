#include "wave.h"

#include <math.h>
#include <string.h>

int wave_init(Wave *w, int n, double dx, double speed, double courant)
{
    if (n < 3 || n > WAVE_POINTS || !(dx > 0.0) || !isfinite(dx * n) || !(speed > 0.0) ||
        !isfinite(speed) || !(courant > 0.0) || !(courant <= 1.0)) {
        return -1;
    }
    memset(w, 0, sizeof *w);
    w->n = n;
    w->dx = dx;
    w->speed = speed;
    w->dt = courant * dx / speed;
    return 0;
}

static double courant_squared(const Wave *w)
{
    double r = w->speed * w->dt / w->dx;
    return r * r;
}

void wave_release(Wave *w, WaveShape displacement, WaveShape velocity)
{
    int last = w->n - 1;
    for (int j = 1; j < last; j++) {
        w->now[j] = displacement ? displacement(j * w->dx) : 0.0;
    }
    w->now[0] = w->now[last] = 0.0;
    w->before[0] = w->before[last] = 0.0;
    double r2 = courant_squared(w);
    for (int j = 1; j < last; j++) {
        double bend = w->now[j + 1] - 2.0 * w->now[j] + w->now[j - 1];
        double moved = velocity ? w->dt * velocity(j * w->dx) : 0.0;
        w->before[j] = w->now[j] - moved + 0.5 * r2 * bend;
    }
    w->time = 0.0;
}

void wave_step(Wave *w)
{
    double r2 = courant_squared(w);
    double left = w->now[0];
    for (int j = 1; j < w->n - 1; j++) {
        double here = w->now[j];
        double next = 2.0 * here - w->before[j] + r2 * (w->now[j + 1] - 2.0 * here + left);
        w->before[j] = here;
        w->now[j] = next;
        left = here;
    }
    w->time += w->dt;
}

/* The displacement continued as an odd function of period 2 length. */
static double continued(WaveShape displacement, double length, double x)
{
    double place = x - 2.0 * length * floor(x / (2.0 * length));
    return place <= length ? displacement(place) : -displacement(2.0 * length - place);
}

double wave_dalembert(const Wave *w, WaveShape displacement, double x, double t)
{
    double length = (w->n - 1) * w->dx, way = w->speed * t;
    return 0.5 *
           (continued(displacement, length, x - way) + continued(displacement, length, x + way));
}

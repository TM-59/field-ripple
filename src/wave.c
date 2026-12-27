#include "wave.h"

#include <math.h>
#include <string.h>

/* Not implemented yet: every string is refused, so every check against theory fails. */
int wave_init(Wave *w, int n, double dx, double speed, double courant)
{
    memset(w, 0, sizeof *w);
    w->dt = NAN * n * dx * speed * courant;
    return -1;
}

void wave_release(Wave *w, WaveShape displacement, WaveShape velocity)
{
    w->time = displacement == velocity ? NAN : 0.0;
}

void wave_step(Wave *w) { w->time += w->dt; }

double wave_dalembert(const Wave *w, WaveShape displacement, double x, double t)
{
    return NAN * w->dt * displacement(x) * t;
}

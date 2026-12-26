/* Klein-Gordon wave packets (handbook S35): a right-moving packet prepared for the leapfrog of
 * field.c, and the two measurements of its motion, the energy centroid and the carrier phase. */
#include "packet.h"

#include <math.h>

static double shape(PacketSpec s, double x, double t)
{
    double omega = sqrt(1.0 + s.k * s.k), vg = s.k / omega;
    double d = x - s.centre - vg * t;
    return s.amp * exp(-d * d / (2.0 * s.sigma * s.sigma)) * cos(s.k * x - omega * t);
}

int packet_set(Field *f, PacketSpec spec)
{
    if (!(spec.k > 0.0) || !(spec.sigma > 0.0)) {
        return -1;
    }
    for (int j = 0; j < f->n; j++) {
        double x = field_x(f, j);
        f->cur[j] = shape(spec, x, 0.0);
        f->prev[j] = shape(spec, x, -f->dt);
    }
    return 0;
}

/* Neighbour of site j, wrapping on a periodic field and clamping otherwise. */
static double side(const Field *f, int j)
{
    if (j < 0) {
        return f->periodic ? f->cur[f->n - 1] : f->cur[0];
    }
    if (j >= f->n) {
        return f->periodic ? f->cur[0] : f->cur[f->n - 1];
    }
    return f->cur[j];
}

double packet_centre(const Field *f)
{
    double sum = 0.0, moment = 0.0;
    for (int j = 0; j < f->n; j++) {
        double phit = (f->cur[j] - f->prev[j]) / f->dt;
        double phix = (side(f, j + 1) - side(f, j - 1)) / (2.0 * f->dx);
        double e = 0.5 * (phit * phit + phix * phix + f->cur[j] * f->cur[j]);
        sum += e;
        moment += e * field_x(f, j);
    }
    return moment / sum;
}

double packet_phase(const Field *f, double k)
{
    double re = 0.0, im = 0.0;
    for (int j = 0; j < f->n; j++) {
        double x = field_x(f, j);
        re += f->cur[j] * cos(k * x);
        im += f->cur[j] * sin(k * x);
    }
    return atan2(im, re);
}

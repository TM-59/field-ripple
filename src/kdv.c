#include "kdv.h"

#include <math.h>

/* Interface only: every call reports failure until the model is written. */

int kdv_init(Kdv *k, int n, double dx)
{
    (void)k;
    (void)n;
    (void)dx;
    return -2;
}

int kdv_add_soliton(Kdv *k, double kappa, double centre)
{
    (void)k;
    (void)kappa;
    (void)centre;
    return -2;
}

int kdv_run(Kdv *k, double span)
{
    (void)k;
    (void)span;
    return -2;
}

double kdv_mass(const Kdv *k)
{
    (void)k;
    return NAN;
}

double kdv_momentum(const Kdv *k)
{
    (void)k;
    return NAN;
}

int kdv_crest(const Kdv *k, double from, double to, KdvCrest *crest)
{
    (void)k;
    (void)from;
    (void)to;
    (void)crest;
    return -2;
}

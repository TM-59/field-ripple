#ifndef PHI4_H
#define PHI4_H

#include "field.h"

/* The phi^4 field phi_tt = phi_xx - lambda phi (phi^2 - 1) in 1+1 dimensions (handbook page 8),
 * c = 1, vacua phi = -1 and +1. Leapfrog on the grid of field.h; the ends copy their neighbour
 * (zero gradient). */
typedef struct {
    int n;
    double x0, dx, dt, lambda;
    double *prev, *cur, *next;
} Phi4;

/* A pair: a kink (from -1 to +1) at -separation/2 moving at +speed and an antikink at
 * +separation/2 moving at -speed. */
typedef struct {
    double separation, speed;
} Phi4Pair;

/* Allocates the three levels; grid.periodic is ignored. Returns 0, or -1 for fewer than 3
 * points, a non-positive dx, dt or lambda, or no memory. */
int phi4_init(Phi4 *f, Grid grid, double lambda);
void phi4_free(Phi4 *f);
/* The exact moving kink (sign +1) or antikink (sign -1):
 * phi = sign tanh(gamma sqrt(lambda/2) (x - centre - v t)). */
void phi4_set_kink(Phi4 *f, Kink k);
/* A kink-antikink pair in the product form K(x + d/2) + AK(x - d/2) - 1, each Lorentz contracted.
 */
void phi4_set_pair(Phi4 *f, Phi4Pair pair);
void phi4_step(Phi4 *f);
/* Energy: integral of phi_t^2/2 + phi_x^2/2 + lambda (phi^2 - 1)^2 / 4. */
double phi4_energy(const Phi4 *f);
/* Position where phi crosses 0 going up (linear interpolation), or NAN if it does not. */
double phi4_kink_position(const Phi4 *f);

#endif

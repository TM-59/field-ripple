#ifndef PACKET_H
#define PACKET_H

#include "field.h"

/* A small Klein-Gordon wave packet on the sine-Gordon field (handbook page 7):
 * amp * exp(-(x - centre)^2 / (2 sigma^2)) * cos(k x), moving to the right. */
typedef struct {
    double amp, k, sigma, centre;
} PacketSpec;

/* Writes the packet into f->cur and the same packet one step earlier (envelope back by
 * v_g dt, carrier phase back by omega dt, omega = sqrt(1 + k^2)) into f->prev.
 * Returns 0, or -1 for a non-positive k or sigma. */
int packet_set(Field *f, PacketSpec spec);

/* Centroid of the linearised energy density (phi_t^2 + phi_x^2 + phi^2) / 2, with phi_t from
 * the last two levels. */
double packet_centre(const Field *f);

/* Phase of the carrier, arg sum_j phi_j exp(i k x_j), in (-pi, pi]; it advances at omega. */
double packet_phase(const Field *f, double k);

#endif

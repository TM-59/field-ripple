/* Klein-Gordon wave packets (handbook S35): src/packet.c on the unchanged field_step against
 * v_g = k / omega, v_p = omega / k and v_p v_g = 1. Every comparison is written so that NaN
 * fails, and each check counts the comparisons it made so a loop that silently runs zero
 * times fails too. */
#include <math.h>
#include <stdio.h>

#include "../src/packet.h"

#define PI 3.14159265358979323846
#define TOL 0.01

static int failures;

#define CHECK(cond, ...)                                                                           \
    do {                                                                                           \
        if (!(cond)) {                                                                             \
            failures++;                                                                            \
            printf("FAIL %s:%d: ", __FILE__, __LINE__);                                            \
            printf(__VA_ARGS__);                                                                   \
            printf("\n");                                                                          \
        }                                                                                          \
    } while (0)

/* True when got is within the relative tolerance tol of want; false for NaN. */
static int near(double got, double want, double tol)
{
    return fabs(got - want) <= tol * fabs(want);
}

/* Least-squares slope of y against x over n points. */
static double slope(const double *x, const double *y, int n)
{
    double sx = 0.0, sy = 0.0, sxx = 0.0, sxy = 0.0;
    for (int i = 0; i < n; i++) {
        sx += x[i];
        sy += y[i];
        sxx += x[i] * x[i];
        sxy += x[i] * y[i];
    }
    return (n * sxy - sx * sy) / (n * sxx - sx * sx);
}

#define SAMPLES 201

/* Runs a packet of wavenumber k for 100 time units and writes the measured speeds and the
 * relative change of the energy. Returns 0 on success. */
static int measure(double k, double *vg, double *vp, double *energy_change)
{
    Field f;
    if (field_init(&f, (Grid){8192, -204.8, 0.05, 0.025, 1}) != 0) {
        return -1;
    }
    if (packet_set(&f, (PacketSpec){1e-3, k, 20.0, -100.0}) != 0) {
        field_free(&f);
        return -1;
    }
    double t[SAMPLES], xc[SAMPLES], ph[SAMPLES], e0 = field_energy(&f), unwrap = 0.0, last = 0.0;
    for (int i = 0; i < SAMPLES; i++) {
        if (i > 0) {
            for (int s = 0; s < 20; s++) {
                field_step(&f);
            }
        }
        double p = packet_phase(&f, k);
        if (i > 0) {
            unwrap += remainder(p - last, 2.0 * PI);
        }
        last = p;
        t[i] = i * 20 * f.dt;
        xc[i] = packet_centre(&f);
        ph[i] = unwrap;
    }
    *vg = slope(t, xc, SAMPLES);
    *vp = slope(t, ph, SAMPLES) / k;
    *energy_change = field_energy(&f) / e0 - 1.0;
    field_free(&f);
    return 0;
}

static void test_speeds_follow_the_dispersion(void)
{
    const double ks[] = {0.5, 1.0, 2.0};
    int compared = 0;
    for (int i = 0; i < 3; i++) {
        double k = ks[i], omega = sqrt(1.0 + k * k), vg = NAN, vp = NAN, de = NAN;
        CHECK(measure(k, &vg, &vp, &de) == 0, "k = %g: set-up failed", k);
        CHECK(near(vg, k / omega, TOL), "k = %g: group speed %g, theory %g", k, vg, k / omega);
        CHECK(near(vp, omega / k, TOL), "k = %g: phase speed %g, theory %g", k, vp, omega / k);
        CHECK(near(vg * vp, 1.0, TOL), "k = %g: v_g v_p = %g, theory 1", k, vg * vp);
        compared += 3;
    }
    CHECK(compared >= 9, "made %d comparisons, need at least 9", compared);
}

static void test_packet_keeps_its_energy(void)
{
    double vg = NAN, vp = NAN, de = NAN;
    CHECK(measure(1.0, &vg, &vp, &de) == 0, "set-up failed");
    CHECK(fabs(de) <= 0.01, "energy changed by %g", de);
}

static void test_rejects_bad_packet(void)
{
    Field f;
    if (field_init(&f, (Grid){64, 0.0, 0.1, 0.05, 1}) != 0) {
        CHECK(0, "allocation failed");
        return;
    }
    CHECK(packet_set(&f, (PacketSpec){1e-3, 1.0, 0.0, 3.0}) == -1, "zero width accepted");
    CHECK(packet_set(&f, (PacketSpec){1e-3, 0.0, 1.0, 3.0}) == -1, "zero wavenumber accepted");
    field_free(&f);
}

int main(void)
{
    test_speeds_follow_the_dispersion();
    test_packet_keeps_its_energy();
    test_rejects_bad_packet();
    if (failures) {
        printf("%d failure(s)\n", failures);
        return 1;
    }
    printf("packet: all tests passed\n");
    return 0;
}

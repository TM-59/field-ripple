/* Expectations and tolerances are fixed before implementing/measuring the solver.
 * Schneider, Understanding the FDTD Method, chapters 3 and 7; handbook S38. */
#include <math.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

#include "../src/maxwell.h"

static int failures;
#define CHECK(condition)                                                                           \
    do {                                                                                           \
        if (!(condition)) {                                                                        \
            (void)printf("FAIL line %d: %s\n", __LINE__, #condition);                              \
            failures++;                                                                            \
        }                                                                                          \
    } while (0)

typedef struct {
    int from, to;
    bool negative;
} PeakWindow;

static double peak(const Maxwell *m, PeakWindow window, double *position)
{
    int best = window.from;
    int sign = window.negative ? -1 : 1;
    for (int j = window.from; j <= window.to; j++) {
        if (!isfinite(m->e[j]) || !isfinite(m->h[j])) {
            return NAN;
        }
        if (sign * m->e[j] > sign * m->e[best]) {
            best = j;
        }
    }
    *position = best * m->dx;
    return m->e[best];
}

static void test_speed_and_fresnel(void)
{
    static Maxwell m;
    const double indices[] = {1.0, 1.5, 2.0};
    for (int k = 0; k < 3; k++) {
        double index = indices[k], position = NAN;
        CHECK(maxwell_init(&m, 2001, 0.1, index, 100.0) == 0);
        CHECK(maxwell_pulse(&m, 50.0, 4.0) == 0);
        for (int step = 0; step < 600; step++) {
            maxwell_step(&m);
        }
        (void)peak(&m, (PeakWindow){1, 999, false}, &position);
        double vacuum_speed = (position - 50.0) / m.time;
        CHECK(fabs(vacuum_speed - 1.0) < 0.01);
        for (int step = 600; step < 2000; step++) {
            maxwell_step(&m);
        }
        double reflected = peak(&m, (PeakWindow){1, 900, true}, &position);
        double transmitted = peak(&m, (PeakWindow){1050, 1900, false}, &position);
        double glass_speed = (position - 100.0) / (m.time - 50.0);
        CHECK(fabs(glass_speed * index - 1.0) < 0.01);
        CHECK(fabs(reflected - (1.0 - index) / (1.0 + index)) < 0.005);
        CHECK(fabs(transmitted - 2.0 / (1.0 + index)) < 0.005);
        CHECK(fabs(reflected * reflected + index * transmitted * transmitted - 1.0) < 0.01);
        (void)printf("index=%g vacuum speed=%.8g glass speed=%.8g r=%.8g t=%.8g\n", index,
                     vacuum_speed, glass_speed, reflected, transmitted);
    }
}

/* maxwell_peak finds the signed extremum of a window and nothing outside it. */
static void test_peak_window(void)
{
    static Maxwell m;
    CHECK(maxwell_init(&m, 101, 0.5, 1.5, 40.0) == 0);
    m.e[20] = 0.25;
    m.e[40] = -0.75;
    m.e[60] = 0.5;
    MaxwellPeak all = maxwell_peak(&m, 0.0, 50.0), right = maxwell_peak(&m, 25.0, 50.0);
    MaxwellPeak none = maxwell_peak(&m, 60.0, 70.0);
    CHECK(all.value == -0.75 && all.at == 20.0);
    CHECK(right.value == 0.5 && right.at == 30.0);
    CHECK(none.value == 0.0 && none.at == 60.0);
}

static void test_invalid_inputs(void)
{
    static Maxwell m;
    CHECK(maxwell_init(&m, 2, 0.1, 1.5, 0.1) == -1);
    CHECK(maxwell_init(&m, MAXWELL_POINTS + 1, 0.1, 1.5, 100.0) == -1);
    CHECK(maxwell_init(&m, 2001, NAN, 1.5, 100.0) == -1);
    CHECK(maxwell_init(&m, 2001, 0.0, 1.5, 100.0) == -1);
    CHECK(maxwell_init(&m, 2001, 0.1, INFINITY, 100.0) == -1);
    CHECK(maxwell_init(&m, 2001, 0.1, 0.5, 100.0) == -1);
    CHECK(maxwell_init(&m, 2001, 0.1, 1.5, NAN) == -1);
    CHECK(maxwell_init(&m, 2001, 0.1, 1.5, 201.0) == -1);
    CHECK(maxwell_init(&m, 2001, 0.1, 1.5, 100.0) == 0);
    CHECK(maxwell_pulse(&m, NAN, 4.0) == -1);
    CHECK(maxwell_pulse(&m, 50.0, NAN) == -1);
    CHECK(maxwell_pulse(&m, 50.0, 0.1) == -1);
    CHECK(maxwell_pulse(&m, 50.0, 9.0) == -1);
    CHECK(maxwell_pulse(&m, 150.0, 4.0) == -1);
    CHECK(maxwell_pulse(&m, 50.0, 4.0) == 0);
    maxwell_step(&m);
    CHECK(maxwell_pulse(&m, 50.0, 4.0) == -1);
}

int main(void)
{
    test_speed_and_fresnel();
    test_peak_window();
    test_invalid_inputs();
    (void)printf("Maxwell: %d failure(s)\n", failures);
    return failures ? EXIT_FAILURE : EXIT_SUCCESS;
}

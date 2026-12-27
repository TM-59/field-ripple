/* The plucked string (handbook S39) against d'Alembert's formula written out here. Expectations and
 * tolerances are fixed before the solver is written. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>

#include "../src/wave.h"

static int failures;
#define CHECK(condition)                                                                           \
    do {                                                                                           \
        if (!(condition)) {                                                                        \
            (void)printf("FAIL line %d: %s\n", __LINE__, #condition);                              \
            failures++;                                                                            \
        }                                                                                          \
    } while (0)

#define LENGTH 40.0
#define WIDTH 1.5

static double middle(double x) { return exp(-0.5 * pow((x - 20.0) / WIDTH, 2.0)); }
static double off_centre(double x) { return exp(-0.5 * pow((x - 14.0) / WIDTH, 2.0)); }
static double triangle(double x) { return x < 10.0 ? x / 10.0 : (LENGTH - x) / 30.0; }

/* A string of length 40 with c = 1, released and run to the time t. */
static void run(Wave *w, double dx, double courant, WaveStart start)
{
    CHECK(wave_init(w, (int)(LENGTH / dx + 0.5) + 1, dx, 1.0, courant) == 0);
    wave_release(w, start);
}

static void advance(Wave *w, double t)
{
    for (int k = (int)((t - w->time) / w->dt + 0.5); k > 0; k--) {
        wave_step(w);
    }
    CHECK(fabs(w->time - t) < 1e-6);
}

/* Largest |u - want| over the nodes; NaN when a node is not finite. */
static double gap(const Wave *w, WaveShape want)
{
    double worst = w->n >= 3 ? 0.0 : NAN;
    for (int j = 0; j < w->n; j++) {
        double d = fabs(w->now[j] - want(j * w->dx));
        worst = d <= worst ? worst : d;
        if (isnan(d)) {
            return NAN;
        }
    }
    return worst;
}

static double two_halves(double x) { return 0.5 * (middle(x - 10.0) + middle(x + 10.0)); }

static void test_pluck_splits(void)
{
    static Wave w;
    run(&w, 0.02, 0.5, (WaveStart){middle, NULL});
    advance(&w, 10.0);
    double error = gap(&w, two_halves), crest = 0.0;
    for (int j = 0; j < w.n; j++) {
        crest = fmax(crest, w.now[j]);
    }
    (void)printf("pluck at t = 10: largest difference %.3g, crest %.6f\n", error, crest);
    CHECK(error <= 1e-4);
    CHECK(fabs(crest - 0.5) <= 1e-4);
}

/* (1 / 2c) times the integral of the Gaussian velocity from x - 10 to x + 10. */
static double kicked(double x)
{
    double scale = WIDTH * sqrt(2.0);
    double area = WIDTH * sqrt(acos(-1.0) / 2.0);
    return 0.5 * area * (erf((x - 10.0) / scale) - erf((x - 30.0) / scale));
}

static void test_kick(void)
{
    static Wave w;
    run(&w, 0.02, 0.5, (WaveStart){NULL, middle});
    advance(&w, 10.0);
    double error = gap(&w, kicked);
    (void)printf("kick at t = 10: largest difference %.3g\n", error);
    CHECK(error <= 1e-4);
}

/* The off-centre pluck at t = 30: the left half has met x = 0 and is at 16, upside down; the right
 * half has met x = 40 and is at 36, upside down. The last two terms are the tails of the halves on
 * their way out, centred at 44 and -16; without them the string would not be at rest at x = 40. */
static double after_one_echo(double x)
{
    return -0.5 * (off_centre(x - 2.0) + off_centre(x - 22.0)) +
           0.5 * (off_centre(x - 30.0) + off_centre(x + 30.0));
}
static double mirrored(double x) { return -off_centre(LENGTH - x); }

static void test_reflection(void)
{
    static Wave w;
    run(&w, 0.01, 0.8, (WaveStart){off_centre, NULL});
    advance(&w, 30.0);
    double echo = gap(&w, after_one_echo);
    double formula = 0.0;
    for (int j = 0; j < w.n; j++) {
        double x = j * w.dx, d = fabs(wave_dalembert(&w, off_centre, x) - after_one_echo(x));
        formula = d <= formula ? formula : d;
        CHECK(!isnan(d));
    }
    advance(&w, 40.0);
    double half = gap(&w, mirrored);
    advance(&w, 80.0);
    double period = gap(&w, off_centre);
    (void)printf("echo at t = 30: %.3g, half period: %.3g, period: %.3g, formula itself %.3g\n",
                 echo, half, period, formula);
    CHECK(echo <= 1e-4);
    CHECK(half <= 1e-4);
    CHECK(period <= 1e-4);
    CHECK(formula <= 1e-12);
}

static void test_unit_courant_is_exact(void)
{
    static Wave w;
    run(&w, 0.1, 1.0, (WaveStart){triangle, NULL});
    double worst = 0.0;
    int compared = 0;
    for (int k = 1; k <= 8; k++) {
        advance(&w, 10.0 * k);
        for (int j = 0; j < w.n; j++) {
            double d = fabs(w.now[j] - wave_dalembert(&w, triangle, j * w.dx));
            worst = d <= worst ? worst : d;
            compared += isfinite(d) != 0;
        }
    }
    (void)printf("triangle, r = 1: largest difference %.3g over %d nodes\n", worst, compared);
    CHECK(worst <= 1e-12);
    CHECK(compared == 8 * 401);
    CHECK(gap(&w, triangle) <= 1e-12);
}

static void test_second_order(void)
{
    static Wave w;
    double errors[2];
    for (int k = 0; k < 2; k++) {
        run(&w, k == 0 ? 0.04 : 0.02, 0.5, (WaveStart){middle, NULL});
        advance(&w, 10.0);
        errors[k] = gap(&w, two_halves);
    }
    (void)printf("error ratio for half the cell size: %.4f\n", errors[0] / errors[1]);
    CHECK(fabs(errors[0] / errors[1] / 4.0 - 1.0) <= 0.05);
}

static void test_invalid_strings(void)
{
    static Wave w;
    /* A refusal counts only when a good string is accepted. */
    int accepted = wave_init(&w, 101, 0.1, 1.0, 1.0) == 0;
    CHECK(accepted && wave_init(&w, 2, 0.1, 1.0, 0.5) == -1);
    CHECK(accepted && wave_init(&w, WAVE_POINTS + 1, 0.1, 1.0, 0.5) == -1);
    CHECK(accepted && wave_init(&w, 101, 0.0, 1.0, 0.5) == -1);
    CHECK(accepted && wave_init(&w, 101, 0.1, NAN, 0.5) == -1);
    CHECK(accepted && wave_init(&w, 101, 0.1, 1.0, 1.01) == -1);
    CHECK(accepted && wave_init(&w, 101, 0.1, 1.0, 0.0) == -1);
}

int main(void)
{
    test_pluck_splits();
    test_kick();
    test_reflection();
    test_unit_courant_is_exact();
    test_second_order();
    test_invalid_strings();
    (void)printf("wave: %d failure(s)\n", failures);
    return failures ? EXIT_FAILURE : EXIT_SUCCESS;
}

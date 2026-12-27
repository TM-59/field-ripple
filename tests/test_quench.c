/* Spontaneous symmetry breaking (handbook S40). Expectations and tolerances are fixed before the
 * model is written; every comparison is written so that NaN fails. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>

#include "../src/quench.h"

static int failures;
#define CHECK(condition)                                                                           \
    do {                                                                                           \
        if (!(condition)) {                                                                        \
            (void)printf("FAIL line %d: %s\n", __LINE__, #condition);                              \
            failures++;                                                                            \
        }                                                                                          \
    } while (0)

static const double wall_energy = 0.94280904158206336; /* 2 sqrt(2) / 3 */

static void run(Quench *q, double t)
{
    for (int k = (int)((t - q->time) / q->dt + 0.5); k > 0; k--) {
        quench_step(q);
    }
    CHECK(fabs(q->time - t) < 1e-6);
}

static void test_growth_rate(void)
{
    static Quench q;
    const double pi = acos(-1.0);
    const int waves[] = {0, 5, 8}; /* on a ring of 20 pi: k = 0, 0.5, 0.8 */
    for (int i = 0; i < 6; i++) {
        double friction = i % 2 == 0 ? 0.5 : 1.0;
        int n = 628, wave = waves[i / 2];
        double dx = 20.0 * pi / n, k = 0.1 * wave;
        CHECK(quench_init(&q, n, dx, friction) == 0);
        double rate = -0.5 * friction + sqrt(0.25 * friction * friction + 1.0 - k * k);
        for (int j = 0; j < n; j++) {
            q.phi[j] = 1e-6 * cos(k * j * dx);
            q.rate[j] = rate * q.phi[j];
        }
        double before = q.phi[0];
        for (int step = 0; step < 100; step++) {
            quench_step(&q);
        }
        double measured = log(q.phi[0] / before) / q.time;
        (void)printf("k = %.1f, friction %.1f: growth rate %.6f, theory %.6f\n", k, friction,
                     measured, rate);
        CHECK(fabs(measured / rate - 1.0) <= 0.01);
    }
}

static void test_vacuum_choice(void)
{
    static Quench up, down;
    CHECK(quench_init(&up, 64, 0.1, 1.0) == 0);
    CHECK(quench_init(&down, 64, 0.1, 1.0) == 0);
    for (int j = 0; j < 64; j++) {
        up.phi[j] = 1e-3;
        down.phi[j] = -1e-3;
    }
    int mirrored = 0;
    for (int step = 0; step < 1200; step++) {
        quench_step(&up);
        quench_step(&down);
        mirrored += up.phi[7] == -down.phi[7] && up.phi[7] > 0.0;
    }
    CHECK(mirrored == 1200);
    CHECK(fabs(up.phi[0] - 1.0) <= 1e-9);
    CHECK(fabs(down.phi[0] + 1.0) <= 1e-9);
    CHECK(quench_energy(&up) <= 1e-9);
    CHECK(quench_walls(&up) == 0);
}

static void test_wall_energy(void)
{
    static Quench q;
    CHECK(quench_init(&q, 400, 0.1, 1.0) == 0);
    for (int j = 0; j < 400; j++) {
        q.phi[j] = j >= 100 && j < 300 ? 1.0 : -1.0;
    }
    run(&q, 60.0);
    double energy = 0.5 * quench_energy(&q), worst = 0.0;
    /* The first wall sits between the nodes 99 and 100. */
    for (int j = 0; j < 200; j++) {
        double d = fabs(q.phi[j] - tanh((j - 99.5) * 0.1 / sqrt(2.0)));
        worst = d <= worst ? worst : d;
        CHECK(!isnan(d));
    }
    (void)printf("energy of a wall %.6f, theory %.6f; profile within %.2g\n", energy, wall_energy,
                 worst);
    CHECK(quench_walls(&q) == 2);
    CHECK(fabs(energy / wall_energy - 1.0) <= 1e-3);
    CHECK(worst <= 1e-3);
}

static void test_quench(void)
{
    static Quench q;
    double energy = 0.0;
    int walls = 0, even = 0, falling = 0;
    for (unsigned seed = 1; seed <= 8; seed++) {
        CHECK(quench_init(&q, 4000, 0.1, 1.0) == 0);
        quench_noise(&q, seed);
        double last = quench_energy(&q);
        for (int t = 1; t <= 60; t++) {
            run(&q, t);
            double now = quench_energy(&q);
            falling += now <= last * (1.0 + 1e-9);
            last = now;
        }
        int count = quench_walls(&q);
        (void)printf("seed %u: %d walls, energy %.4f, %.4f a wall\n", seed, count, last,
                     last / count);
        even += count % 2 == 0 && count >= 0;
        walls += count;
        energy += last;
    }
    CHECK(even == 8);
    CHECK(falling == 8 * 60);
    CHECK(walls >= 16);
    CHECK(fabs(energy / (walls * wall_energy) - 1.0) <= 0.03);
}

static void test_invalid_quenches(void)
{
    static Quench q;
    /* A refusal counts only when a good field is accepted. */
    int accepted = quench_init(&q, 100, 0.1, 0.0) == 0;
    CHECK(accepted && quench_init(&q, 2, 0.1, 1.0) == -1);
    CHECK(accepted && quench_init(&q, QUENCH_POINTS + 1, 0.1, 1.0) == -1);
    CHECK(accepted && quench_init(&q, 100, 0.6, 1.0) == -1);
    CHECK(accepted && quench_init(&q, 100, NAN, 1.0) == -1);
    CHECK(accepted && quench_init(&q, 100, 0.1, -1.0) == -1);
}

int main(void)
{
    test_growth_rate();
    test_vacuum_choice();
    test_wall_energy();
    test_quench();
    test_invalid_quenches();
    (void)printf("quench: %d failure(s)\n", failures);
    return failures ? EXIT_FAILURE : EXIT_SUCCESS;
}

/* The phi^4 kink (handbook S36): src/phi4.c against the kink's rest energy 2 sqrt(2)/3
 * sqrt(lambda), its moving energy gamma times that, its speed, and the energy of a kink-antikink
 * collision. Every comparison is written so that NaN fails, and each check counts the comparisons
 * it made so a loop that silently runs zero times fails too. */
#include <math.h>
#include <stdio.h>

#include "../src/phi4.h"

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

/* True when |got - want| <= tol * scale; false for NaN. */
static int near(double got, double want, double scale, double tol)
{
    return fabs(got - want) <= tol * fabs(scale);
}

static double rest_energy(double lambda) { return 2.0 * sqrt(2.0) / 3.0 * sqrt(lambda); }

static void test_rest_energy(void)
{
    const double lambdas[] = {0.5, 1.0, 2.0, 4.0};
    int compared = 0;
    for (int i = 0; i < 4; i++) {
        Phi4 f;
        if (phi4_init(&f, (Grid){4001, -40.0, 0.02, 0.01, 0}, lambdas[i]) != 0) {
            CHECK(0, "allocation failed");
            continue;
        }
        phi4_set_kink(&f, (Kink){0.0, 0.0, 1});
        double e = phi4_energy(&f), want = rest_energy(lambdas[i]);
        CHECK(near(e, want, want, 1e-3), "lambda %g: E %.8g, theory %.8g", lambdas[i], e, want);
        phi4_free(&f);
        compared++;
    }
    CHECK(compared >= 4, "compared %d couplings, need at least 4", compared);
}

static void test_moving_kink(void)
{
    const double speeds[] = {0.3, 0.6, 0.8};
    int compared = 0;
    for (int i = 0; i < 3; i++) {
        double v = speeds[i], gamma = 1.0 / sqrt(1.0 - v * v);
        Phi4 f;
        if (phi4_init(&f, (Grid){8001, -80.0, 0.02, 0.01, 0}, 1.0) != 0) {
            CHECK(0, "allocation failed");
            continue;
        }
        phi4_set_kink(&f, (Kink){-20.0, v, 1});
        double e0 = phi4_energy(&f);
        for (int s = 0; s < 4000; s++) {
            phi4_step(&f);
        }
        double want = gamma * rest_energy(1.0), x = phi4_kink_position(&f);
        CHECK(near(e0, want, want, 1e-3), "v %g: E %.8g, gamma E0 %.8g", v, e0, want);
        CHECK(near(x, -20.0 + 40.0 * v, 1.0, 0.01), "v %g: kink at %g after t = 40, theory %g", v,
              x, -20.0 + 40.0 * v);
        double e_end = phi4_energy(&f);
        CHECK(near(e_end, want, want, 1e-3) && near(e_end, e0, want, 1e-6),
              "v %g: energy drifted to %.10g from %.10g", v, e_end, e0);
        phi4_free(&f);
        compared += 3;
    }
    CHECK(compared >= 9, "made %d comparisons, need at least 9", compared);
}

static void test_collision_keeps_energy(void)
{
    Phi4 f;
    if (phi4_init(&f, (Grid){8001, -80.0, 0.02, 0.01, 0}, 1.0) != 0) {
        CHECK(0, "allocation failed");
        return;
    }
    phi4_set_pair(&f, (Phi4Pair){20.0, 0.3});
    int bad = 0;
    double e0 = phi4_energy(&f), worst = 0.0, want = 2.0 / sqrt(1.0 - 0.09) * rest_energy(1.0);
    for (int s = 0; s < 20000; s++) {
        phi4_step(&f);
        double change = fabs(phi4_energy(&f) / e0 - 1.0);
        if (!(change <= 1e-3)) {
            bad++; /* also counts NaN, so a zero energy fails */
        }
        worst = fmax(worst, change);
    }
    CHECK(near(e0, want, want, 1e-3), "pair energy %.8g, two moving kinks %.8g", e0, want);
    CHECK(bad == 0, "energy changed by more than 1e-3 at %d steps (largest %g)", bad, worst);
    phi4_free(&f);
}

static void test_rejects_bad_field(void)
{
    Phi4 f;
    CHECK(phi4_init(&f, (Grid){100, 0.0, 0.1, 0.05, 0}, 0.0) == -1, "zero lambda accepted");
    CHECK(phi4_init(&f, (Grid){2, 0.0, 0.1, 0.05, 0}, 1.0) == -1, "2 points accepted");
}

int main(void)
{
    test_rest_energy();
    test_moving_kink();
    test_collision_keeps_energy();
    test_rejects_bad_field();
    if (failures) {
        printf("%d failure(s)\n", failures);
        return 1;
    }
    printf("phi4: all tests passed\n");
    return 0;
}

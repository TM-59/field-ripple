/* KdV solitons (handbook S37): src/kdv.c, the Zabusky-Kruskal scheme for
 * u_t + 6 u u_x + u_xxx = 0, against the solitary wave 2 kappa^2 sech^2(kappa (x - 4 kappa^2 t))
 * and the shifts two solitons give each other. Every comparison is written so that NaN fails,
 * and each check counts the comparisons it made so a loop that silently runs zero times fails
 * too. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>

#include "../src/kdv.h"

#define DX 0.15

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

static void test_speed_is_twice_the_height(void)
{
    const double kappas[] = {0.5, 0.75, 1.0};
    Kdv *k = malloc(sizeof *k);
    CHECK(k != NULL, "no memory");
    double before = 0.0;
    int compared = 0;
    for (int i = 0; k && i < 3; i++) {
        double kappa = kappas[i], height = 2.0 * kappa * kappa;
        KdvCrest crest = {NAN, NAN};
        CHECK(kdv_init(k, 400, DX) == 0, "valid grid refused");
        CHECK(kdv_add_soliton(k, kappa, 15.0) == 0, "valid soliton refused");
        CHECK(kdv_run(k, 5.0) == 0, "valid run refused");
        CHECK(kdv_crest(k, 0.0, 60.0, &crest) == 0, "no crest found");
        double speed = (crest.at - 15.0) / k->time;
        CHECK(near(speed, 2.0 * height, 0.01), "kappa %g: speed %g, twice the height is %g", kappa,
              speed, 2.0 * height);
        CHECK(near(crest.height, height, 0.005), "kappa %g: height %g, not %g", kappa, crest.height,
              height);
        double worst = 0.0;
        for (int j = 0; j < k->n; j++) {
            double c = cosh(kappa * (j * k->dx - crest.at));
            worst = fmax(worst, fabs(k->now[j] - height / (c * c)));
        }
        CHECK(worst <= 0.005 * height, "kappa %g: shape off by %g of the height", kappa,
              worst / height);
        CHECK(speed > before, "kappa %g: no faster than the lower soliton", kappa);
        before = speed;
        compared++;
    }
    CHECK(compared >= 3, "only %d solitons compared", compared);
    free(k);
}

static void test_soliton_integrals(void)
{
    const double kappas[] = {0.5, 0.75, 1.0};
    Kdv *k = malloc(sizeof *k);
    CHECK(k != NULL, "no memory");
    int compared = 0;
    for (int i = 0; k && i < 3; i++) {
        double kappa = kappas[i];
        CHECK(kdv_init(k, 400, DX) == 0, "valid grid refused");
        CHECK(kdv_add_soliton(k, kappa, 30.0) == 0, "valid soliton refused");
        CHECK(near(kdv_mass(k), 4.0 * kappa, 1e-6), "kappa %g: mass %g, not 4 kappa", kappa,
              kdv_mass(k));
        CHECK(near(kdv_momentum(k), 8.0 * kappa * kappa * kappa / 3.0, 1e-6),
              "kappa %g: momentum %g, not 8 kappa^3 / 3", kappa, kdv_momentum(k));
        compared++;
    }
    CHECK(compared >= 3, "only %d solitons compared", compared);
    free(k);
}

/* A soliton run alone for the given time on the collision's grid; its crest. */
static KdvCrest alone(double kappa, double centre, double time)
{
    KdvCrest crest = {NAN, NAN};
    Kdv *k = malloc(sizeof *k);
    if (k && kdv_init(k, 467, DX) == 0 && kdv_add_soliton(k, kappa, centre) == 0 &&
        kdv_run(k, time) == 0 && kdv_crest(k, 0.0, 70.0, &crest) == 0) {
        /* The run ends on a whole step, a little after `time`: take the crest back. */
        crest.at -= 4.0 * kappa * kappa * (k->time - time);
    }
    free(k);
    return crest;
}

static void test_collision_only_shifts_them(void)
{
    Kdv *k = malloc(sizeof *k);
    CHECK(k != NULL, "no memory");
    if (!k) {
        return;
    }
    CHECK(kdv_init(k, 467, DX) == 0, "valid grid refused");
    CHECK(kdv_add_soliton(k, 1.0, 10.0) == 0 && kdv_add_soliton(k, 0.5, 25.0) == 0,
          "valid solitons refused");
    double lowest = 10.0;
    int compared = 0;
    for (int i = 0; i < 200; i++) {
        KdvCrest top = {NAN, NAN};
        CHECK(kdv_run(k, 0.05) == 0, "valid run refused");
        CHECK(kdv_crest(k, 0.0, 70.0, &top) == 0, "no crest found");
        lowest = fmin(lowest, top.height);
        compared++;
    }
    CHECK(compared >= 200, "only %d times compared", compared);
    CHECK(fabs(lowest - 1.5) <= 0.01, "lowest crest in the collision %g, not 2 (1 - 0.25)", lowest);
    /* Afterwards the tall soliton is on the right of x = 42, the small one on the left. */
    KdvCrest tall = {NAN, NAN}, small = {NAN, NAN};
    CHECK(kdv_crest(k, 42.0, 70.0, &tall) == 0 && kdv_crest(k, 20.0, 42.0, &small) == 0,
          "crests not found after the collision");
    KdvCrest tall_alone = alone(1.0, 10.0, k->time), small_alone = alone(0.5, 25.0, k->time);
    CHECK(tall.at > small.at + 10.0, "the tall soliton did not get past the small one");
    CHECK(near(tall.height, tall_alone.height, 0.005), "tall soliton %g high, alone %g",
          tall.height, tall_alone.height);
    CHECK(near(small.height, small_alone.height, 0.005), "small soliton %g high, alone %g",
          small.height, small_alone.height);
    double ahead = tall.at - tall_alone.at, behind = small.at - small_alone.at;
    CHECK(fabs(ahead - log(3.0)) <= 0.02, "tall soliton shifted by %g, not ln 3 = %g", ahead,
          log(3.0));
    CHECK(fabs(behind + 2.0 * log(3.0)) <= 0.02, "small soliton shifted by %g, not -2 ln 3 = %g",
          behind, -2.0 * log(3.0));
    free(k);
}

static void test_mass_and_momentum_hold(void)
{
    Kdv *k = malloc(sizeof *k);
    CHECK(k != NULL, "no memory");
    if (!k) {
        return;
    }
    CHECK(kdv_init(k, 467, DX) == 0, "valid grid refused");
    CHECK(kdv_add_soliton(k, 1.0, 10.0) == 0 && kdv_add_soliton(k, 0.5, 25.0) == 0,
          "valid solitons refused");
    double mass = kdv_mass(k), momentum = kdv_momentum(k);
    CHECK(near(mass, 6.0, 1e-6), "mass of the pair %g, not 4 (1 + 0.5)", mass);
    int compared = 0;
    for (int i = 0; i < 40; i++) {
        CHECK(kdv_run(k, 0.25) == 0, "valid run refused");
        CHECK(near(kdv_mass(k), mass, 1e-10), "t = %g: mass %g, was %g", k->time, kdv_mass(k),
              mass);
        CHECK(near(kdv_momentum(k), momentum, 1e-4), "t = %g: momentum %g, was %g", k->time,
              kdv_momentum(k), momentum);
        compared++;
    }
    CHECK(compared >= 40, "only %d times compared", compared);
    free(k);
}

static void test_rejects_bad_input(void)
{
    Kdv *k = malloc(sizeof *k);
    CHECK(k != NULL, "no memory");
    if (!k) {
        return;
    }
    CHECK(kdv_init(k, 8, DX) == -1, "eight points accepted");
    CHECK(kdv_init(k, KDV_POINTS + 1, DX) == -1, "too many points accepted");
    CHECK(kdv_init(k, 100, 0.0) == -1, "zero spacing accepted");
    CHECK(kdv_init(k, 100, DX) == 0, "valid grid refused");
    CHECK(kdv_add_soliton(k, 0.0, 5.0) == -1, "kappa 0 accepted");
    CHECK(kdv_add_soliton(k, 1.0, -1.0) == -1, "centre left of the line accepted");
    CHECK(kdv_add_soliton(k, 1.0, 16.0) == -1, "centre right of the line accepted");
    CHECK(kdv_run(k, 0.0) == -1, "zero span accepted");
    CHECK(kdv_run(k, -1.0) == -1, "negative span accepted");
    CHECK(kdv_add_soliton(k, 1.0, 5.0) == 0, "valid soliton refused");
    CHECK(kdv_run(k, 0.01) == 0, "valid run refused");
    CHECK(kdv_add_soliton(k, 1.0, 10.0) == -1, "soliton added to a running field");
    KdvCrest crest;
    CHECK(kdv_crest(k, 20.0, 30.0, &crest) == -1, "crest found off the line");
    free(k);
}

int main(void)
{
    test_speed_is_twice_the_height();
    test_soliton_integrals();
    test_collision_only_shifts_them();
    test_mass_and_momentum_hold();
    test_rejects_bad_input();
    if (failures) {
        printf("%d failure(s)\n", failures);
        return 1;
    }
    printf("kdv: all tests passed\n");
    return 0;
}

/* Regenerates every plotted figure of docs/theory and the table of measured values
 * (docs/theory/figures/values.md). Run with `make theory-figs`. Each figure is produced by the
 * same solver (src/field.c) and story layer (src/line.c) the game uses; nothing is drawn by hand.
 */
#include "../src/field.h"
#include "../src/kdv.h"
#include "../src/line.h"
#include "../src/maxwell.h"
#include "../src/packet.h"
#include "../src/pair.h"
#include "../src/phi4.h"
#include "../src/quench.h"
#include "../src/svg.h"
#include "../src/wave.h"

#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define PI 3.14159265358979323846
#define MAXN 4096

static char dir[512];
static FILE *values;
static float xs[MAXN], ya[MAXN], yb[MAXN], yc[MAXN];

static const char *path(const char *name)
{
    static char buf[640];
    (void)snprintf(buf, sizeof buf, "%s/%s", dir, name);
    return buf;
}

static void plot(const char *name, const char *title, const char *xl, const char *yl, int count,
                 const Series *s, int ns)
{
    if (svg_plot(path(name), &(Chart){title, xl, yl}, xs, count, s, ns) != 0) {
        (void)fprintf(stderr, "cannot write %s\n", name);
        exit(1);
    }
}

/* One row of the measured-values table: id | what | measured | theory | relative error. */
static void value(const char *id, const char *what, double measured, double theory)
{
    double err = theory != 0.0 ? fabs(measured / theory - 1.0) : fabs(measured - theory);
    (void)fprintf(values, "| `%s` | %s | %.6g | %.6g | %.2e |\n", id, what, measured, theory, err);
}

static void run(Field *f, double t)
{
    int steps = (int)(t / f->dt + 0.5);
    for (int s = 0; s < steps; s++) {
        field_step(f);
    }
}

static double density(const Field *f, int j)
{
    double pt = (f->cur[j] - f->prev[j]) / f->dt, gx = field_gradient(f, j);
    return 0.5 * pt * pt + 0.5 * gx * gx + (1.0 - cos(f->cur[j]));
}

/* 01: the potential 1 - cos(phi) and the restoring torque -sin(phi). */
static void fig_potential(void)
{
    int n = 401;
    for (int i = 0; i < n; i++) {
        double phi = -PI + 4.0 * PI * i / (n - 1);
        xs[i] = (float)(phi / PI);
        ya[i] = (float)(1.0 - cos(phi));
        yb[i] = (float)(-sin(phi));
    }
    Series s[] = {{"V = 1 - cos(phi)", ya, "#1f77b4"}, {"-sin(phi)", yb, "#d62728"}};
    plot("potential.svg", "Potential and restoring torque", "phi / pi", "value", n, s, 2);
}

/* 02: kink profiles and their energy density at three speeds, taken from field_set_kink. */
static void fig_kink(void)
{
    double speeds[3] = {0.0, 0.6, 0.9};
    float *prof[3] = {ya, yb, yc};
    static float dens[3][MAXN];
    int n = 1601;
    for (int k = 0; k < 3; k++) {
        Field f;
        if (field_init(&f, (Grid){n, -8.0, 0.01, 0.005, 0})) {
            exit(1);
        }
        field_set_kink(&f, (Kink){0.0, speeds[k], 1});
        for (int j = 0; j < n; j++) {
            xs[j] = (float)field_x(&f, j);
            prof[k][j] = (float)(f.cur[j] / PI);
            dens[k][j] = (float)density(&f, j);
        }
        char id[32], what[96];
        (void)snprintf(id, sizeof id, "kink-energy-v%.1f", speeds[k]);
        (void)snprintf(what, sizeof what, "energy of the initial kink at v = %.1f (theory 8 gamma)",
                       speeds[k]);
        value(id, what, field_energy(&f), 8.0 / sqrt(1.0 - speeds[k] * speeds[k]));
        (void)snprintf(id, sizeof id, "kink-charge-v%.1f", speeds[k]);
        (void)snprintf(what, sizeof what,
                       "topological charge (phi(right) - phi(left)) / 2 pi at v = %.1f", speeds[k]);
        value(id, what, (f.cur[n - 1] - f.cur[0]) / (2.0 * PI), 1.0);
        field_free(&f);
    }
    Series s[] = {{"v = 0", ya, "#1f77b4"}, {"v = 0.6", yb, "#2ca02c"}, {"v = 0.9", yc, "#d62728"}};
    plot("kink-profiles.svg", "Kink profile phi(x) at three speeds", "x", "phi / pi", n, s, 3);
    Series d[] = {{"v = 0", dens[0], "#1f77b4"},
                  {"v = 0.6", dens[1], "#2ca02c"},
                  {"v = 0.9", dens[2], "#d62728"}};
    plot("energy-density.svg", "Energy density of the kink", "x", "energy density", n, d, 3);
}

/* 03: after running the solver, width and energy against speed (Lorentz contraction, E = 8 gamma).
 */
static void fig_contraction(void)
{
    int n = 19;
    for (int i = 0; i < n; i++) {
        double v = 0.05 * i, gamma = 1.0 / sqrt(1.0 - v * v);
        Field f;
        if (field_init(&f, (Grid){2000, -100.0, 0.1, 0.05, 0})) {
            exit(1);
        }
        field_set_kink(&f, (Kink){-20.0, v, 1});
        run(&f, 20.0);
        xs[i] = (float)v;
        ya[i] = (float)(2.0 / field_max_gradient(&f)); /* width 2 / max phi_x = 1 / gamma */
        yb[i] = (float)(1.0 / gamma);
        yc[i] = (float)(field_energy(&f) / 8.0);
        if (i == 12) {
            value("width-v0.6", "width 2 / max(phi_x) after t = 20 at v = 0.6 (theory 1 / gamma)",
                  ya[i], 1.0 / gamma);
            value("energy-v0.6", "energy after t = 20 at v = 0.6 (theory 8 gamma)",
                  field_energy(&f), 8.0 * gamma);
            value("worldline-v0.6", "kink position after t = 20 at v = 0.6 (theory x0 + v t)",
                  field_kink_position(&f), -20.0 + v * 20.0);
        }
        if (i == 18) {
            value("width-v0.9", "width 2 / max(phi_x) after t = 20 at v = 0.9 (theory 1 / gamma)",
                  ya[i], 1.0 / gamma);
        }
        field_free(&f);
    }
    Series s[] = {{"measured", ya, "#1f77b4"}, {"sqrt(1 - v^2)", yb, "#d62728"}};
    plot("contraction.svg", "Lorentz contraction of the kink", "speed v (c = 1)", "width", n, s, 2);
    for (int i = 0; i < n; i++) {
        yb[i] = (float)(1.0 / sqrt(1.0 - xs[i] * xs[i]));
    }
    Series e[] = {{"measured E / 8", yc, "#1f77b4"}, {"gamma", yb, "#d62728"}};
    plot("energy-gamma.svg", "Energy of the moving kink", "speed v (c = 1)", "E / 8", n, e, 2);
}

/* Angular frequency of a small standing wave amp cos(k x), from the time of its first zero at x =
 * 0. */
static double measured_omega(double k, Grid grid)
{
    double dt = grid.dt;
    Field f;
    if (field_init(&f, grid)) {
        exit(1);
    }
    field_set_wave(&f, 1e-4, k);
    double t = 0.0, before = f.cur[0], quarter = NAN;
    for (int s = 0; s < 200000 && isnan(quarter); s++) {
        field_step(&f);
        t += dt;
        if (before > 0.0 && f.cur[0] <= 0.0) {
            quarter = t - dt * (0.0 - f.cur[0]) / (before - f.cur[0]);
        }
        before = f.cur[0];
    }
    field_free(&f);
    return PI / (2.0 * quarter);
}

/* 04: dispersion omega^2 = 1 + k^2, the grid's own dispersion, and the measured points. */
static void fig_dispersion(void)
{
    int n = 400, count = 40;
    double dx = 0.1, dt = 0.05, length = n * dx;
    for (int m = 1; m <= count; m++) {
        double k = 2.0 * PI * (4 * m) /
                   length; /* k from 0.63 to 25.1: up to 0.8 of the grid's Nyquist pi/dx */
        double grid =
            4.0 / (dx * dx) * pow(sin(0.5 * k * dx), 2.0) + 1.0; /* linearised right-hand side */
        double disc = 2.0 / dt * asin(fmin(1.0, 0.5 * dt * sqrt(grid)));
        double w = measured_omega(k, (Grid){n, 0.0, dx, dt, 1});
        xs[m - 1] = (float)k;
        ya[m - 1] = (float)sqrt(1.0 + k * k);
        yb[m - 1] = (float)disc;
        yc[m - 1] = (float)w;
        if (m == 1) {
            value("dispersion-k0.63", "omega of a small wave at k = 0.628 (theory sqrt(1 + k^2))",
                  w, sqrt(1.0 + k * k));
        }
        if (m == 20) {
            value("dispersion-grid-k12.6",
                  "omega at k = 12.57 against the grid's own dispersion relation", w, disc);
        }
    }
    Series s[] = {{"sqrt(1 + k^2)", ya, "#d62728"},
                  {"grid relation", yb, "#2ca02c"},
                  {"measured", yc, "#1f77b4"}};
    plot("dispersion.svg", "Dispersion of small waves", "wavenumber k", "omega", count, s, 3);
}

/* 05: relative energy error of a moving kink on the game's grid and on a grid twice as fine in x
 * and t (a second-order scheme: the error should fall by about four). */
static void fig_energy_error(void)
{
    double dxs[2] = {0.1, 0.05}, worst[2] = {0.0, 0.0};
    float *out[2] = {ya, yb};
    int samples = 201;
    for (int k = 0; k < 2; k++) {
        Field f;
        if (field_init(&f, (Grid){(int)(200.0 / dxs[k]), -100.0, dxs[k], 0.5 * dxs[k], 0})) {
            exit(1);
        }
        field_set_kink(&f, (Kink){-20.0, 0.5, 1});
        double exact = 8.0 / sqrt(1.0 - 0.25);
        for (int i = 0; i < samples; i++) {
            if (i) {
                run(&f, 0.2);
            }
            double rel = field_energy(&f) / exact - 1.0;
            xs[i] = (float)(0.2 * i);
            out[k][i] = (float)(rel * 1e3);
            if (fabs(rel) > worst[k]) {
                worst[k] = fabs(rel);
            }
        }
        field_free(&f);
    }
    value("energy-error-game-grid",
          "largest relative error of the energy against 8 gamma over t = 40, v = 0.5, dx = 0.1, dt "
          "= 0.05 (ideal 0)",
          worst[0], 0.0);
    value("energy-error-ratio",
          "ratio of that error to the error on a grid twice as fine in x and t (second order: 4)",
          worst[0] / worst[1], 4.0);
    Series s[] = {{"dx = 0.1", ya, "#d62728"}, {"dx = 0.05", yb, "#1f77b4"}};
    plot("energy-error.svg", "Energy error against the exact 8 gamma", "time t",
         "relative error x 1000", samples, s, 2);
}

/* 06: growth of the shortest grid wave after 400 steps against dt/dx (the CFL limit). */
static void fig_cfl(void)
{
    int count = 61, n = 200;
    double dx = 0.1, limit = 2.0 / sqrt(4.0 + dx * dx);
    for (int i = 0; i < count; i++) {
        double ratio = 0.5 + 0.01 * i;
        Field f;
        if (field_init(&f, (Grid){n, 0.0, dx, ratio * dx, 1})) {
            exit(1);
        }
        for (int j = 0; j < n; j++) {
            f.cur[j] = f.prev[j] = (j % 2 ? -1e-9 : 1e-9); /* the sawtooth mode k = pi/dx */
        }
        for (int s = 0; s < 400; s++) {
            field_step(&f);
        }
        double m = 0.0;
        for (int j = 0; j < n; j++) {
            if (fabs(f.cur[j]) > m) {
                m = fabs(f.cur[j]);
            }
        }
        xs[i] = (float)ratio;
        ya[i] = (float)log10(fmin(m, 1e30) / 1e-9);
        yb[i] = ratio > limit ? ya[i] : 0.0f;
        field_free(&f);
    }
    double first = NAN;
    for (int i = 0; i < count && isnan(first); i++) {
        if (ya[i] > 1.0f) {
            first = xs[i];
        }
    }
    value("cfl-limit",
          "smallest dt/dx on the 0.01 grid of ratios at which the sawtooth mode grows tenfold "
          "(theory: first ratio above 2 / sqrt(4 + dx^2))",
          first, ceil(limit * 100.0) / 100.0 > limit ? ceil(limit * 100.0) / 100.0 : limit + 0.01);
    Series s[] = {{"growth", ya, "#1f77b4"}, {"past the limit", yb, "#d62728"}};
    plot("cfl.svg", "Stability of the scheme against dt/dx", "dt / dx",
         "log10 (amplitude / initial)", count, s, 2);
}

/* 07: momentum of a kink pushed by a uniform bias, against F t with F = 2 pi eps. */
static void fig_push(void)
{
    double eps = 0.01, force = 2.0 * PI * eps;
    int count = 101;
    Field f;
    if (field_init(&f, (Grid){3000, -200.0, 0.1, 0.05, 0})) {
        exit(1);
    }
    f.eps = eps;
    field_set_kink(&f, (Kink){60.0, 0.0, 1}); /* a positive bias pushes a rising kink towards -x */
    double before = field_kink_position(&f);
    xs[0] = ya[0] = yb[0] = yc[0] = 0.0f;
    for (int i = 1; i < count; i++) {
        run(&f, 2.0);
        double x = field_kink_position(&f), v = (x - before) / 2.0,
               t = 2.0 * i - 1.0; /* speed at the middle of the interval */
        double p = force * t, theory = p / sqrt(p * p + 64.0);
        before = x;
        xs[i] = (float)t;
        ya[i] = (float)fabs(v);
        yb[i] = (float)theory;
        yc[i] = (float)(8.0 * fabs(v) / sqrt(1.0 - v * v));
        if (i == 50) {
            value("push-speed-t99",
                  "speed of the pushed kink at t = 99, eps = 0.01 (theory p / sqrt(p^2 + 64), p = "
                  "2 pi eps t)",
                  fabs(v), theory);
            value("push-momentum-t99", "momentum 8 gamma v at t = 99 (theory 2 pi eps t)", yc[i],
                  p);
        }
    }
    field_free(&f);
    Series s[] = {{"measured", ya, "#1f77b4"}, {"p / sqrt(p^2+64)", yb, "#d62728"}};
    plot("push-speed.svg", "A uniform bias pushes the kink like a relativistic particle", "time t",
         "speed |v|", count, s, 2);
    for (int i = 0; i < count; i++) {
        yb[i] = (float)(force * xs[i]);
    }
    Series m[] = {{"8 gamma v", yc, "#1f77b4"}, {"F t", yb, "#d62728"}};
    plot("push-momentum.svg", "Momentum grows linearly under a constant force", "time t",
         "momentum |p|", count, m, 2);
}

/* 08: the same small pulse (it travels at the group velocity, below c) after reflecting from a
 * clamped end and after wrapping a periodic box. */
static void fig_boundary(void)
{
    int n = 400;
    float *out[2] = {ya, yb};
    for (int k = 0; k < 2; k++) {
        Field f;
        if (field_init(&f, (Grid){n, 0.0, 0.1, 0.05, k})) {
            exit(1);
        }
        for (int j = 0; j < n; j++) {
            double x = field_x(&f, j);
            f.cur[j] = 1e-3 * exp(-pow(x - 32.0, 2.0) / 2.0);
            f.prev[j] = 1e-3 * exp(-pow(x - 32.0 + f.dt, 2.0) / 2.0); /* moving to +x at about c */
        }
        run(&f, 24.0);
        for (int j = 0; j < n; j++) {
            xs[j] = (float)field_x(&f, j);
            out[k][j] = (float)(f.cur[j] * 1e3);
        }
        field_free(&f);
    }
    Series s[] = {{"clamped end", ya, "#d62728"}, {"periodic", yb, "#1f77b4"}};
    plot("boundary.svg", "A pulse 24 t after leaving x = 32 (the grid ends at x = 40)", "x",
         "phi x 1000", n, s, 2);
}

/* 09: where phi crosses pi: the exact kink, the grid samples and the interpolated position. */
static void fig_position(void)
{
    int n = 161;
    Field coarse;
    double centre = 0.137;
    if (field_init(&coarse, (Grid){41, -10.0, 0.5, 0.05, 0})) {
        exit(1);
    }
    field_set_kink(&coarse, (Kink){centre, 0.0, 1});
    double found = field_kink_position(&coarse);
    for (int i = 0; i < n; i++) {
        double x = -2.0 + 4.0 * i / (n - 1), g = (x + 10.0) / 0.5;
        int j = (int)floor(g);
        xs[i] = (float)x;
        ya[i] = (float)(4.0 * atan(exp(x - centre)) / PI);
        yb[i] = (float)((coarse.cur[j] + (g - j) * (coarse.cur[j + 1] - coarse.cur[j])) /
                        PI); /* the grid's straight segments */
        yc[i] = 1.0f;
    }
    value("position-dx0.5",
          "interpolated kink position on a coarse grid dx = 0.5 (true centre 0.137)", found,
          centre);
    field_free(&coarse);
    Field fine;
    if (field_init(&fine, (Grid){2000, -100.0, 0.1, 0.05, 0})) {
        exit(1);
    }
    field_set_kink(&fine, (Kink){centre, 0.0, 1});
    value("position-dx0.1",
          "interpolated kink position on the game's grid dx = 0.1 (true centre 0.137)",
          field_kink_position(&fine), centre);
    field_free(&fine);
    Series s[] = {{"exact kink", ya, "#1f77b4"},
                  {"grid dx = 0.5", yb, "#d62728"},
                  {"phi = pi", yc, "#888888"}};
    plot("position.svg", "Locating the kink: where phi crosses pi", "x", "phi / pi", n, s, 3);
}

/* 10: The Flood Line: stopping distance against speed, with the full and the slack torque. */
static void fig_stop(void)
{
    Line full, slack;
    line_init(&full, LE_ALL);
    line_init(&slack, LE_ALL);
    slack.leg = 4;
    slack.count = 0;
    int n = 91;
    for (int i = 0; i < n; i++) {
        double v = 0.01 * i;
        xs[i] = (float)v;
        ya[i] = (float)line_stop_distance(&full, v);
        yb[i] = (float)line_stop_distance(&slack, v);
    }
    double v = 0.5, d = line_stop_distance(&full, v);
    value("stop-distance-v0.5",
          "stopping distance from v = 0.5 at full torque (theory 8 (gamma - 1) / (2 pi 0.08))", d,
          8.0 * (1.0 / sqrt(0.75) - 1.0) / (2.0 * PI * 0.08));
    value("brake-speed-inverse", "line_brake_speed applied to that distance (theory 0.5)",
          line_brake_speed(&full, d), v);
    value("torque-slack",
          "motor torque in the last leg after the cut, relative to full (theory 0.65)",
          line_torque(&slack) / line_torque(&full), 0.65);
    line_free(&full);
    line_free(&slack);
    Series s[] = {{"full torque", ya, "#1f77b4"}, {"slack (x0.65)", yb, "#d62728"}};
    plot("stop-distance.svg", "Distance the motor needs to stop a turn", "speed v (c = 1)",
         "stopping distance", n, s, 2);
}

/* 11: The Flood Line: the first leg under "run down the valley for 12 t, then coast". */
static void fig_motor(void)
{
    Line l;
    line_init(&l, LE_ALL);
    line_answer(&l, 0); /* close the opening scene: the first leg starts */
    int n = 121;
    static float charge[MAXN];
    double start = line_value(&l, LV_CHARGE), dial_at_ramp = 0.0;
    for (int i = 0; i < n; i++) {
        if (i) {
            line_tick(&l, (LineInput){1, i <= 60 ? LC_DOWN : LC_COAST});
        }
        xs[i] = (float)(LINE_FRAME * i);
        ya[i] = (float)line_value(&l, LV_MOTOR);
        yb[i] = (float)line_value(&l, LV_V);
        charge[i] = (float)line_value(&l, LV_CHARGE);
        if (fabs(xs[i] - LINE_RAMP) < 0.5 * LINE_FRAME) {
            dial_at_ramp = ya[i];
        }
    }
    value("motor-ramp", "motor dial one ramp time (2 pi t) after switching on (theory 1: full)",
          dial_at_ramp, 1.0);
    /* Charge drawn while the dial ramps 0 -> 1 over 2 pi and holds at 1 until t = 12, then ramps
     * down over 2 pi. */
    value("motor-drain",
          "charge used by that run (theory 0.005 x integral of the dial = 0.005 x 12)",
          start - charge[n - 1], 0.005 * 12.0);
    line_free(&l);
    Series s[] = {{"motor dial", ya, "#d62728"}, {"speed v", yb, "#1f77b4"}};
    plot("motor-ramp.svg", "The winding motor spins up and down over 2 pi t", "time t",
         "dial and speed", n, s, 2);
    Series c[] = {{"cell charge", charge, "#2ca02c"}};
    plot("motor-charge.svg", "Charge drawn by the motor in that run", "time t", "charge", n, c, 1);
}

/* 12: The Flood Line: the wobble of the speed readout with and without the call from the far end.
 */
static void fig_wobble(void)
{
    Line called, alone;
    line_init(&called, LE_ALL);
    line_init(&alone, LE_ALL);
    called.count = 1;
    alone.count = 0;
    int n = 301;
    double peak[2] = {0.0, 0.0};
    for (int i = 0; i < n; i++) {
        called.time = alone.time = 0.05 * i;
        xs[i] = (float)(0.05 * i);
        ya[i] = (float)line_wobble(&alone);
        yb[i] = (float)line_wobble(&called);
        if (fabsf(ya[i]) > peak[0]) {
            peak[0] = fabsf(ya[i]);
        }
        if (fabsf(yb[i]) > peak[1]) {
            peak[1] = fabsf(yb[i]);
        }
    }
    value("wobble-call",
          "largest readout wobble with the call, relative to without it, over t = 15 (theory 0.10)",
          peak[1] / peak[0], 0.10);
    line_free(&called);
    line_free(&alone);
    Series s[] = {{"no call", ya, "#d62728"}, {"with the call", yb, "#1f77b4"}};
    plot("wobble.svg", "Wobble added to the speed readout", "night clock t",
         "added to the shown speed", n, s, 2);
}

/* 13: The Flood Line: the three answers of the call from the far end, on states set by hand. */
static void check_cue(void)
{
    Line l;
    line_init(&l, LE_ALL);
    line_answer(&l, 0); /* the first leg: mark at 18, the far end alive */
    l.x = 17.5;
    l.v = 0.0;
    value("cue-on-mark", "call with the turn standing 0.5 from the mark (2 = let it go)",
          line_cue(&l), 2.0);
    l.x = 14.0;
    l.v = 0.6;
    value("cue-brake",
          "call 4.0 from the mark at v = 0.6, where the stopping distance is 3.98 (1 = brake)",
          line_cue(&l), 1.0);
    l.x = 2.0;
    l.v = 0.2;
    value("cue-nothing", "call 16 from the mark at v = 0.2 (0 = nothing)", line_cue(&l), 0.0);
    value("cue-estimate",
          "coast speed shown for v = 0.2 with the motor off (theory 0.2: nothing to add)",
          line_coast_speed(&l, 0.2), 0.2);
    l.count = 0;
    l.x = 17.5;
    l.v = 0.0;
    value("cue-silent", "call once the far end is gone (0 = nothing)", line_cue(&l), 0.0);
    line_free(&l);
}

/* 14: kink-antikink pair from the exact solution at t = -40, v = 0.5: the solver against
 * Perring-Skyrme. */
static void fig_pair(void)
{
    double v = 0.5, t0 = -40.0, worst = 0.0;
    static float d[2][MAXN];
    Field f;
    if (field_init(&f, (Grid){1201, -60.0, 0.1, 0.05, 0})) {
        exit(1);
    }
    field_set_pair(&f, v, t0);
    int n = 601;
    for (int k = 1; k <= 8; k++) {
        run(&f, 10.0);
        double t = t0 + 10.0 * k;
        for (int j = 0; j < f.n; j++) {
            double g = fabs(f.cur[j] - sg_pair_exact(field_x(&f, j), t, v));
            if (g > worst) {
                worst = g;
            }
        }
        if (k == 3 || k == 5) { /* t = -10 and t = +10 */
            int m = k == 3 ? 0 : 1;
            for (int i = 0; i < n; i++) {
                double x = -30.0 + 0.1 * i;
                xs[i] = (float)x;
                d[m][i] = (float)(field_value_at(&f, x) / PI);
                (m ? yb : ya)[i] = (float)(sg_pair_exact(x, t, v) / PI);
            }
        }
    }
    field_free(&f);
    value("pair-gap-v0.5",
          "largest |phi - Perring-Skyrme| (rad) from t = -40 to 40, v = 0.5, dx = 0.1 (ideal 0)",
          worst, 0.0);
    Series s[] = {{"solver t = -10", d[0], "#1f77b4"},
                  {"exact t = -10", ya, "#9ecae1"},
                  {"solver t = +10", d[1], "#d62728"},
                  {"exact t = +10", yb, "#fcae91"}};
    plot("pair-snapshots.svg", "Kink-antikink pair at v = 0.5 before and after it meets", "x",
         "phi / pi", n, s, 4);
}

/* 15: the centres of the pair (|phi| = pi) against time, and the phase shift against speed. */
static void fig_shift(void)
{
    double v = 0.3, gamma = 1.0 / sqrt(1.0 - v * v), lag = log(1.0 / v) / gamma,
           t0 = -(20.0 - lag) / v;
    static float free_in[MAXN];
    Field f;
    if (field_init(&f, (Grid){1201, -60.0, 0.1, 0.05, 0})) {
        exit(1);
    }
    field_set_pair(&f, v, t0);
    int n = 241;
    double span = -2.0 * t0;
    for (int i = 0; i < n; i++) {
        if (i) {
            run(&f, span / (n - 1));
        }
        double t = t0 + span * i / (n - 1), c[2];
        int k = field_fronts(&f, c, 2);
        xs[i] = (float)t;
        ya[i] =
            (float)(k == 2 ? c[0]
                           : 0.0); /* 0 while |phi| < pi everywhere: the two have merged at x = 0 */
        yb[i] = (float)(k == 2 ? c[1] : 0.0);
        free_in[i] = (float)(v * t - lag); /* the left soliton's path had it not met the other */
    }
    field_free(&f);
    Series w[] = {{"left centre", ya, "#1f77b4"},
                  {"right centre", yb, "#d62728"},
                  {"free path of the left one", free_in, "#888888"}};
    plot("pair-worldlines.svg", "Centres of the pair at v = 0.3: they pass through", "time t",
         "x where |phi| = pi", n, w, 3);

    int m = 19;
    for (int i = 0; i < m; i++) {
        double u = 0.05 * (i + 1);
        xs[i] = (float)u;
        ya[i] = (float)sg_pair_shift(u);
        yb[i] = (float)pair_measure_shift((PairTrial){u, 0.1}, NULL);
    }
    Speeds speeds;
    value("shift-v0.1",
          "forward shift after the collision at v = 0.1 (theory 2 sqrt(1 - v^2) ln(1/v))",
          pair_measure_shift((PairTrial){0.1, 0.1}, NULL), sg_pair_shift(0.1));
    value("shift-v0.5",
          "forward shift after the collision at v = 0.5 (theory 2 sqrt(1 - v^2) ln(1/v))",
          pair_measure_shift((PairTrial){0.5, 0.1}, &speeds), sg_pair_shift(0.5));
    value("speed-out-v0.5",
          "fitted speed after the collision against before it, v = 0.5 (theory: equal)", speeds.out,
          speeds.in);
    value("shift-v0.9", "forward shift after the collision at v = 0.9, dx = 0.1",
          pair_measure_shift((PairTrial){0.9, 0.1}, NULL), sg_pair_shift(0.9));
    value("shift-v0.95",
          "forward shift at v = 0.95, dx = 0.1: the width 1/gamma = 0.31 is three grid cells",
          pair_measure_shift((PairTrial){0.95, 0.1}, NULL), sg_pair_shift(0.95));
    Series s[] = {{"2 sqrt(1-v^2) ln(1/v)", ya, "#d62728"}, {"measured", yb, "#1f77b4"}};
    plot("pair-shift.svg", "Forward shift of each soliton after the collision", "speed v (c = 1)",
         "shift", m, s, 2);
}

/* 16: energy reading and momentum through a collision of the superposed pair at v = 0.5 (they meet
 * at t = 40). */
static void fig_pair_conserved(void)
{
    Field f;
    if (field_init(&f, (Grid){2401, -120.0, 0.1, 0.05, 0})) {
        exit(1);
    }
    field_set_superposed_pair(&f, 20.0, 0.5);
    double e0 = field_energy(&f), worst_p = 0.0;
    int n = 401;
    for (int i = 0; i < n; i++) {
        if (i) {
            run(&f, 0.25);
        }
        double p = field_momentum(&f);
        xs[i] = (float)(0.25 * i);
        ya[i] = (float)((field_energy(&f) / e0 - 1.0) * 1e3);
        yb[i] = (float)(p * 1e10);
        if (fabs(p) > worst_p) {
            worst_p = fabs(p);
        }
    }
    value("pair-energy-v0.5", "energy of the superposed pair at v = 0.5 (theory 16 gamma)", e0,
          sg_pair_energy(0.5));
    value("pair-energy-after",
          "energy at t = 100 (60 t after the collision) against the start (theory: equal)",
          field_energy(&f), e0);
    value("pair-momentum", "largest |P| of the symmetric pair through the collision (theory 0)",
          worst_p, 0.0);
    field_free(&f);
    Series s[] = {{"(E / E0 - 1) x 1000", ya, "#2ca02c"}, {"P x 1e10", yb, "#1f77b4"}};
    plot("pair-conserved.svg", "Energy reading and momentum through the collision (meet at t = 40)",
         "time t", "scaled value", n, s, 2);
}

/* 17: the breather: phi(0, t) against the exact solution, its frequency and its energy. */
static void fig_breather(void)
{
    double w = 0.5;
    Field f;
    if (field_init(&f, (Grid){1201, -60.0, 0.1, 0.05, 0})) {
        exit(1);
    }
    field_set_breather(&f, (Breather){w, 0.0, 0.0});
    int n = 601;
    for (int i = 0; i < n; i++) {
        if (i) {
            run(&f, 0.1);
        }
        xs[i] = (float)(0.1 * i);
        ya[i] = (float)field_value_at(&f, 0.0);
        yb[i] = (float)sg_breather_exact(0.0, 0.1 * i, w);
    }
    field_free(&f);
    Series s[] = {{"solver phi(0, t)", ya, "#1f77b4"}, {"exact", yb, "#d62728"}};
    plot("breather-centre.svg", "Breather at omega = 0.5: phi at its centre", "time t", "phi(0, t)",
         n, s, 2);

    BreatherStats coarse, fine;
    value("breather-omega-0.3", "measured angular frequency over 20 periods, omega = 0.3",
          breather_measure_frequency((BreatherTrial){0.3, 0.1, 20}, NULL), 0.3);
    value("breather-omega-0.5", "measured angular frequency over 20 periods, omega = 0.5",
          breather_measure_frequency((BreatherTrial){0.5, 0.1, 20}, &coarse), 0.5);
    (void)breather_measure_frequency((BreatherTrial){0.5, 0.05, 20}, &fine);
    double drift = coarse.energy_drift, swing = coarse.swing;
    value("breather-omega-0.8", "measured angular frequency over 20 periods, omega = 0.8",
          breather_measure_frequency((BreatherTrial){0.8, 0.1, 20}, NULL), 0.8);
    value("breather-drift-0.5",
          "largest change of E between breaths (field at rest), omega = 0.5 (ideal 0)", drift, 0.0);
    value("breather-swing-ratio",
          "within-breath swing of the energy reading, dx = 0.1 over dx = 0.05 (second order: 4)",
          swing / fine.swing, 4.0);

    int m = 19;
    for (int i = 0; i < m; i++) {
        double u = 0.05 * (i + 1);
        Field g;
        if (field_init(&g, (Grid){1201, -60.0, 0.1, 0.05, 0})) {
            exit(1);
        }
        field_set_breather(&g,
                           (Breather){u, 0.5 * PI / u, 0.0}); /* a peak: the field stands still */
        xs[i] = (float)u;
        ya[i] = (float)sg_breather_energy(u);
        yb[i] = (float)field_energy(&g);
        if (i == 9) {
            value("breather-energy-0.5",
                  "energy of the breather at omega = 0.5 (theory 16 sqrt(1 - omega^2))",
                  field_energy(&g), sg_breather_energy(u));
        }
        field_free(&g);
    }
    Series e[] = {{"16 sqrt(1 - omega^2)", ya, "#d62728"}, {"measured", yb, "#1f77b4"}};
    plot("breather-energy.svg", "Energy of the breather", "angular frequency omega", "energy", m, e,
         2);
}

/* 18: bound and unbound: front separation of a breather and of a pair, and the energy threshold 16.
 */
static void fig_bound(void)
{
    double w = 0.3, v = 0.3;
    Field b, p;
    if (field_init(&b, (Grid){1201, -60.0, 0.1, 0.05, 0}) ||
        field_init(&p, (Grid){1201, -60.0, 0.1, 0.05, 0})) {
        exit(1);
    }
    field_set_breather(&b, (Breather){w, 0.0, 0.0});
    field_set_pair(&p, v, 0.0);
    int n = 301;
    double wide = 0.0;
    for (int i = 0; i < n; i++) {
        if (i) {
            run(&b, 0.25);
            run(&p, 0.25);
        }
        double c[2];
        xs[i] = (float)(0.25 * i);
        ya[i] = (float)(field_fronts(&b, c, 2) == 2 ? c[1] - c[0] : 0.0);
        if (ya[i] > wide) {
            wide = ya[i];
        }
        yb[i] = (float)(field_fronts(&p, c, 2) == 2 ? c[1] - c[0] : 0.0);
        yc[i] = (float)sg_breather_separation(w);
    }
    field_free(&b);
    field_free(&p);
    value("breather-separation-0.3",
          "widest front separation of the breather, omega = 0.3 (theory 2 arccosh(nu/omega)/nu)",
          wide, sg_breather_separation(w));
    Series s[] = {{"breather omega = 0.3", ya, "#1f77b4"},
                  {"pair v = 0.3", yb, "#d62728"},
                  {"2 arccosh(nu/omega)/nu", yc, "#888888"}};
    plot("bound-unbound.svg", "A breather stays bound; a pair flies apart", "time t",
         "distance between the centres", n, s, 3);

    int m = 19;
    for (int i = 0; i < m; i++) {
        double u = 0.05 * (i + 1);
        xs[i] = (float)u;
        ya[i] = (float)sg_pair_energy(u);
        yb[i] = (float)sg_breather_energy(u);
        yc[i] = 16.0f;
    }
    Series e[] = {{"pair 16 gamma(v)", ya, "#d62728"},
                  {"breather 16 sqrt(1-omega^2)", yb, "#1f77b4"},
                  {"two kinks at rest", yc, "#888888"}};
    plot("threshold.svg", "Energy of a pair and of a breather against 16",
         "v (pair) or omega (breather)", "energy", m, e, 3);
}

/* 19: grid limits: error of the shift (v = 0.7) and of the breather frequency (omega = 0.3) against
 * dx. */
static void fig_collision_grid(void)
{
    double dxs[4] = {0.4, 0.2, 0.1, 0.05}, es[4], ew[4];
    for (int i = 0; i < 4; i++) {
        es[i] = fabs(pair_measure_shift((PairTrial){0.7, dxs[i]}, NULL) / sg_pair_shift(0.7) - 1.0);
        ew[i] =
            fabs(breather_measure_frequency((BreatherTrial){0.3, dxs[i], 10}, NULL) / 0.3 - 1.0);
        xs[i] = (float)log10(dxs[i]);
        ya[i] = (float)log10(es[i]);
        yb[i] = (float)log10(ew[i]);
    }
    for (int i = 0; i < 4; i++) {
        /* slope 2 through the game grid (dx = 0.1), drawn once every error is measured */
        yc[i] = (float)(log10(ew[2]) + 2.0 * (xs[i] - log10(0.1)));
    }
    value("shift-order", "error of the v = 0.7 shift on dx = 0.1 over dx = 0.05 (second order: 4)",
          es[2] / es[3], 4.0);
    value("omega-order",
          "error of the omega = 0.3 frequency on dx = 0.1 over dx = 0.05 (second order: 4)",
          ew[2] / ew[3], 4.0);
    value("omega-0.2-dx0.05", "measured frequency of the omega = 0.2 breather on dx = 0.05",
          breather_measure_frequency((BreatherTrial){0.2, 0.05, 20}, NULL), 0.2);
    /* A slow kink on a coarse grid: no Peierls-Nabarro pinning is visible at this resolution. */
    Field f;
    if (field_init(&f, (Grid){1000, -200.0, 0.4, 0.2, 0})) {
        exit(1);
    }
    field_set_kink(&f, (Kink){-50.0, 0.05, 1});
    double x0 = field_kink_position(&f);
    run(&f, 400.0);
    value("slow-kink-dx0.4", "mean speed of a v = 0.05 kink over t = 400 on a coarse grid dx = 0.4",
          (field_kink_position(&f) - x0) / 400.0, 0.05);
    field_free(&f);
    Series s[] = {{"shift, v = 0.7", ya, "#d62728"},
                  {"frequency, omega = 0.3", yb, "#1f77b4"},
                  {"slope 2", yc, "#888888"}};
    plot("collision-grid.svg", "Grid error of collisions and breathers", "log10 dx (dt = dx / 2)",
         "log10 relative error", 4, s, 3);
}

/* 20: both exact solutions satisfy phi_tt = phi_xx - sin(phi): residual by central differences
 * (step h = 1e-3). */
static void check_residual(void)
{
    double h = 1e-3, worst[2] = {0.0, 0.0};
    for (int k = 0; k < 2; k++) {
        for (int i = 0; i <= 200; i++) {
            for (int m = 0; m <= 40; m++) {
                double x = -10.0 + 0.1 * i, t = -10.0 + 0.5 * m;
                double (*u)(double, double, double) = k ? sg_breather_exact : sg_pair_exact;
                double p = k ? 0.4 : 0.5, c = u(x, t, p);
                double tt = (u(x, t + h, p) - 2.0 * c + u(x, t - h, p)) / (h * h);
                double xx = (u(x + h, t, p) - 2.0 * c + u(x - h, t, p)) / (h * h);
                double r = fabs(tt - xx + sin(c));
                if (r > worst[k]) {
                    worst[k] = r;
                }
            }
        }
    }
    value("pair-residual",
          "largest |phi_tt - phi_xx + sin phi| of the exact pair, v = 0.5, by differences h = 1e-3 "
          "(ideal 0)",
          worst[0], 0.0);
    value("breather-residual", "same for the exact breather, omega = 0.4 (ideal 0)", worst[1], 0.0);
}

/* S35: Klein-Gordon packets, measured group and phase speeds against k / omega and omega / k. */
/* What a packet run measured: group and phase speed and the relative energy change. */
typedef struct {
    double vg, vp, de;
} PacketRun;

/* Runs a packet of wavenumber k for 100 time units; copies the last level into keep if given. */
static PacketRun packet_run(double k, Field *keep)
{
    const double tmax = 100.0;
    Field f;
    if (field_init(&f, (Grid){8192, -204.8, 0.05, 0.025, 1}) != 0 ||
        packet_set(&f, (PacketSpec){1e-3, k, 20.0, -100.0}) != 0) {
        exit(1);
    }
    enum { M = 401 };
    static double t[M], xc[M], ph[M];
    int samples = (int)lround(tmax / (20 * f.dt)) + 1;
    double e0 = field_energy(&f), unwrap = 0.0, last = 0.0;
    for (int i = 0; i < samples && i < M; i++) {
        if (i > 0) {
            for (int s = 0; s < 20; s++) {
                field_step(&f);
            }
        }
        double q = packet_phase(&f, k);
        if (i > 0) {
            unwrap += remainder(q - last, 2.0 * PI);
        }
        last = q;
        t[i] = i * 20 * f.dt;
        xc[i] = packet_centre(&f);
        ph[i] = unwrap;
    }
    double sx = 0, sxx = 0, sa = 0, sxa = 0, sb = 0, sxb = 0;
    for (int i = 0; i < samples; i++) {
        sx += t[i];
        sxx += t[i] * t[i];
        sa += xc[i];
        sxa += t[i] * xc[i];
        sb += ph[i];
        sxb += t[i] * ph[i];
    }
    double den = samples * sxx - sx * sx;
    PacketRun run = {(samples * sxa - sx * sa) / den, (samples * sxb - sx * sb) / den / k,
                     field_energy(&f) / e0 - 1.0};
    if (keep) {
        for (int j = 0; j < f.n; j++) {
            keep->cur[j] = f.cur[j];
        }
    }
    field_free(&f);
    return run;
}

static void fig_packet(void)
{
    int n = 0;
    double vg = 0.0, vp = 0.0, de = 0.0;
    for (int i = 1; i <= 12; i++, n++) {
        double k = 0.25 * i, omega = sqrt(1.0 + k * k);
        PacketRun run = packet_run(k, NULL);
        vg = run.vg;
        vp = run.vp;
        de = run.de;
        xs[n] = (float)k;
        ya[n] = (float)vg;
        yb[n] = (float)(k / omega);
        yc[n] = (float)vp;
        if (i == 2) {
            value("packet-product-k0.5", "v_g v_p measured at k = 0.5 (theory 1)", vg * vp, 1.0);
        }
        if (i == 8) {
            value("packet-vg-k2", "group speed of the packet at k = 2 (theory 2 / sqrt 5)", vg,
                  2.0 / sqrt(5.0));
            value("packet-vp-k2", "phase speed of the crests at k = 2 (theory sqrt 5 / 2)", vp,
                  sqrt(5.0) / 2.0);
            value("packet-energy", "relative energy change of the k = 2 packet over t = 100", de,
                  0.0);
        }
    }
    static float vp_theory[MAXN];
    for (int i = 0; i < n; i++) {
        vp_theory[i] = (float)(sqrt(1.0 + (double)xs[i] * xs[i]) / xs[i]);
    }
    Series s[] = {{"group speed, measured", ya, "#1f77b4"},
                  {"k / omega", yb, "#d62728"},
                  {"phase speed, measured", yc, "#2ca02c"},
                  {"omega / k", vp_theory, "#9467bd"}};
    plot("packet-speeds.svg", "Klein-Gordon packets: group and phase speed", "wavenumber k",
         "speed (c = 1)", n, s, 4);

    Field end;
    if (field_init(&end, (Grid){8192, -204.8, 0.05, 0.025, 1}) != 0 ||
        packet_set(&end, (PacketSpec){1e-3, 1.0, 20.0, -100.0}) != 0) {
        exit(1);
    }
    n = 0;
    for (int j = 1000; j < 6000; j += 2, n++) {
        double x = field_x(&end, j), d1 = x + 100.0 - 100.0 / sqrt(2.0);
        xs[n] = (float)x;
        ya[n] = (float)(end.cur[j] / 1e-3);
        yc[n] = (float)exp(-d1 * d1 / 800.0);
    }
    (void)packet_run(1.0, &end);
    n = 0;
    for (int j = 1000; j < 6000; j += 2, n++) {
        yb[n] = (float)(end.cur[j] / 1e-3);
    }
    field_free(&end);
    Series sn[] = {{"phi / A at t = 0", ya, "#1f77b4"},
                   {"phi / A at t = 100", yb, "#2ca02c"},
                   {"envelope moved by v_g t", yc, "#d62728"}};
    plot("packet-snapshot.svg", "A k = 1 packet before and after 100 time units", "x",
         "phi / amplitude", n, sn, 3);
}

/* S36: the phi^4 kink, its rest energy against the coupling, and the left kink's position in
 * kink-antikink collisions. */
static double phi4_rest(double lambda)
{
    Phi4 f;
    if (phi4_init(&f, (Grid){4001, -40.0, 0.02, 0.01, 0}, lambda) != 0) {
        exit(1);
    }
    phi4_set_kink(&f, (Kink){0.0, 0.0, 1});
    double e = phi4_energy(&f);
    phi4_free(&f);
    return e;
}

static void fig_phi4(void)
{
    int n = 0;
    for (int i = 1; i <= 16; i++, n++) {
        double lambda = 0.25 * i;
        xs[n] = (float)lambda;
        ya[n] = (float)phi4_rest(lambda);
        yb[n] = (float)(2.0 * sqrt(2.0) / 3.0 * sqrt(lambda));
    }
    Series se[] = {{"phi4_energy of the static kink", ya, "#1f77b4"},
                   {"2 sqrt(2)/3 sqrt(lambda)", yb, "#d62728"}};
    plot("phi4-energy.svg", "phi^4 kink rest energy against the coupling", "lambda", "energy E_K",
         n, se, 2);
    value("phi4-rest-1", "static kink energy, lambda = 1, dx = 0.02 (theory 2 sqrt(2)/3)",
          phi4_rest(1.0), 2.0 * sqrt(2.0) / 3.0);
    value("phi4-rest-4", "the same, lambda = 4 (theory 4 sqrt(2)/3)", phi4_rest(4.0),
          4.0 * sqrt(2.0) / 3.0);

    const double speeds[] = {0.15, 0.35};
    float *ys[] = {ya, yb};
    double drift = 0.0;
    for (int k = 0; k < 2; k++) {
        Phi4 f;
        if (phi4_init(&f, (Grid){8001, -80.0, 0.02, 0.01, 0}, 1.0) != 0) {
            exit(1);
        }
        phi4_set_pair(&f, (Phi4Pair){20.0, speeds[k]});
        double e0 = phi4_energy(&f);
        n = 0;
        for (int s = 0; s <= 15000; s++) {
            if (s % 100 == 0) {
                double x = phi4_kink_position(&f);
                xs[n] = (float)(s * f.dt);
                ys[k][n] = (float)(isnan(x) ? 0.0 : x); /* 0 once the pair has merged */
                n++;
            }
            phi4_step(&f);
            drift = fmax(drift, fabs(phi4_energy(&f) / e0 - 1.0));
        }
        phi4_free(&f);
    }
    value("phi4-collision-drift",
          "largest relative energy change through the collisions at 0.15 and 0.35 c (limit 1e-3)",
          drift, 0.0);
    Series sc[] = {{"closing at 0.15 c", ya, "#1f77b4"}, {"closing at 0.35 c", yb, "#d62728"}};
    plot("phi4-collision.svg", "phi^4 kink-antikink collisions: where the kink is", "time",
         "kink position (0 once merged)", n, sc, 2);
}

/* Where the two solitons of the collision end up, measured against solitons run alone on the
 * same grid for the same time. */
typedef struct {
    double ahead;  /* the tall soliton against a tall one alone */
    double behind; /* the small soliton against a small one alone */
    double lowest; /* the lowest crest seen on the way */
} KdvShifts;

static KdvCrest kdv_alone(int n, double dx, double kappa, double centre, double time)
{
    static Kdv k;
    KdvCrest crest = {0.0, 0.0};
    if (kdv_init(&k, n, dx) != 0 || kdv_add_soliton(&k, kappa, centre) != 0 ||
        kdv_run(&k, time) != 0 || kdv_crest(&k, 0.0, 70.0, &crest) != 0) {
        (void)fprintf(stderr, "kdv run failed\n");
        exit(1);
    }
    crest.at -= 4.0 * kappa * kappa * (k.time - time);
    return crest;
}

static KdvShifts kdv_collision(int n, double dx)
{
    static Kdv k;
    KdvShifts out = {0.0, 0.0, 10.0};
    KdvCrest tall, small;
    if (kdv_init(&k, n, dx) != 0 || kdv_add_soliton(&k, 1.0, 10.0) != 0 ||
        kdv_add_soliton(&k, 0.5, 25.0) != 0) {
        (void)fprintf(stderr, "kdv setup failed\n");
        exit(1);
    }
    for (int i = 0; i < 200; i++) {
        (void)kdv_run(&k, 0.05);
        (void)kdv_crest(&k, 0.0, 70.0, &tall);
        out.lowest = fmin(out.lowest, tall.height);
    }
    (void)kdv_crest(&k, 42.0, 70.0, &tall);
    (void)kdv_crest(&k, 20.0, 42.0, &small);
    out.ahead = tall.at - kdv_alone(n, dx, 1.0, 10.0, k.time).at;
    out.behind = small.at - kdv_alone(n, dx, 0.5, 25.0, k.time).at;
    return out;
}

static void fig_kdv(void)
{
    static Kdv k, lone;
    const double dx = 0.15;
    int n = 0;
    double shape = 0.0;
    for (int i = 4; i <= 12; i++, n++) {
        double kappa = 0.1 * i, height = 2.0 * kappa * kappa;
        KdvCrest crest = {0.0, 0.0};
        (void)kdv_init(&k, 400, dx);
        (void)kdv_add_soliton(&k, kappa, 15.0);
        (void)kdv_run(&k, 5.0);
        (void)kdv_crest(&k, 0.0, 60.0, &crest);
        xs[n] = (float)height;
        ya[n] = (float)((crest.at - 15.0) / k.time);
        yb[n] = (float)(2.0 * height);
        if (i == 5 || i == 10) {
            value(i == 5 ? "kdv-speed-0.5" : "kdv-speed-1",
                  i == 5 ? "speed of the soliton kappa = 0.5, dx = 0.15 (theory 4 kappa^2 = 1)"
                         : "speed of the soliton kappa = 1, dx = 0.15 (theory 4 kappa^2 = 4)",
                  (crest.at - 15.0) / k.time, 4.0 * kappa * kappa);
        }
        if (i == 10) {
            for (int j = 0; j < k.n; j++) {
                double c = cosh(kappa * (j * k.dx - crest.at));
                shape = fmax(shape, fabs(k.now[j] - height / (c * c)) / height);
            }
        }
    }
    Series sv[] = {{"measured", ya, "#1f77b4"}, {"twice the height", yb, "#d62728"}};
    plot("kdv-speed.svg", "Speed of a KdV soliton against its height (dx = 0.15)", "height A",
         "speed", n, sv, 2);
    value("kdv-shape",
          "largest abs(u - 2 kappa^2 sech^2) / height after 5 time units, kappa = 1 (limit 0.005)",
          shape, 0.0);
    (void)kdv_init(&k, 400, dx);
    (void)kdv_add_soliton(&k, 1.0, 30.0);
    value("kdv-mass", "mass of the soliton kappa = 1 on the grid (theory 4 kappa)", kdv_mass(&k),
          4.0);
    value("kdv-momentum", "its momentum (theory 8 kappa^3 / 3)", kdv_momentum(&k), 8.0 / 3.0);

    (void)kdv_init(&k, 467, dx);
    (void)kdv_add_soliton(&k, 1.0, 10.0);
    (void)kdv_add_soliton(&k, 0.5, 25.0);
    (void)kdv_init(&lone, 467, dx);
    (void)kdv_add_soliton(&lone, 1.0, 10.0);
    double mass = kdv_mass(&k), momentum = kdv_momentum(&k);
    static float before[MAXN], during[MAXN], after[MAXN];
    for (int j = 0; j < k.n; j++) {
        before[j] = (float)k.now[j];
    }
    n = 0;
    for (int i = 1; i <= 100; i++, n++) {
        KdvCrest top = {0.0, 0.0}, single = {0.0, 0.0};
        (void)kdv_run(&k, 0.1);
        (void)kdv_run(&lone, 0.1);
        (void)kdv_crest(&k, 0.0, 70.0, &top);
        (void)kdv_crest(&lone, 0.0, 70.0, &single);
        xs[n] = (float)k.time;
        ya[n] = (float)(top.at - single.at - 4.0 * (k.time - lone.time));
        if (i == 45) {
            for (int j = 0; j < k.n; j++) {
                during[j] = (float)k.now[j];
            }
        }
    }
    Series sh[] = {{"highest crest", ya, "#1f77b4"}};
    plot("kdv-shift.svg", "How far the tall soliton gets ahead of one running alone (ln 3 = 1.099)",
         "time", "distance ahead", n, sh, 1);
    value("kdv-mass-drift", "relative change of the mass through the collision (theory 0)",
          kdv_mass(&k) / mass - 1.0, 0.0);
    value("kdv-momentum-drift",
          "relative change of the momentum through the collision (theory 0, limit 1e-4)",
          kdv_momentum(&k) / momentum - 1.0, 0.0);
    for (int j = 0; j < k.n; j++) {
        xs[j] = (float)(j * k.dx);
        after[j] = (float)k.now[j];
    }
    Series sp[] = {
        {"t = 0", before, "#7f7f7f"}, {"t = 4.5", during, "#d62728"}, {"t = 10", after, "#1f77b4"}};
    plot("kdv-profiles.svg", "The water before, during and after the collision", "x", "u", k.n, sp,
         3);

    KdvShifts coarse = kdv_collision(467, dx), fine = kdv_collision(700, 0.1);
    value("kdv-shift-tall", "tall soliton ahead of one run alone, dx = 0.15 (theory ln 3)",
          coarse.ahead, log(3.0));
    value("kdv-shift-small", "small soliton against one run alone, dx = 0.15 (theory -2 ln 3)",
          coarse.behind, -2.0 * log(3.0));
    value("kdv-shift-tall-0.1", "the tall soliton's shift on dx = 0.1", fine.ahead, log(3.0));
    value("kdv-shift-small-0.1", "the small soliton's shift on dx = 0.1", fine.behind,
          -2.0 * log(3.0));
    value("kdv-lowest",
          "lowest crest seen during the collision, sampled every 0.05 (theory 2 (1 - 1/4))",
          coarse.lowest, 1.5);
}

/* The pulse of tests/test_maxwell.c (centre 50, width 4, glass from x = 100 on) at t = 100, on
 * cells of size dx. */
static void maxwell_glass(Maxwell *m, double dx, double index)
{
    if (maxwell_init(m, (int)(200.0 / dx + 0.5) + 1, dx, index, 100.0) != 0 ||
        maxwell_pulse(m, 50.0, 4.0) != 0) {
        (void)fprintf(stderr, "maxwell setup failed\n");
        exit(1);
    }
    for (int step = (int)(100.0 / m->dt + 0.5); step > 0; step--) {
        maxwell_step(m);
    }
}

/* 10: a pulse before and after it meets glass, the two amplitudes against the index, and how far
 * they are from Fresnel's formulas on two grids. */
static void fig_maxwell(void)
{
    static Maxwell m;
    if (maxwell_init(&m, 2001, 0.1, 1.5, 100.0) != 0 || maxwell_pulse(&m, 50.0, 4.0) != 0) {
        exit(1);
    }
    for (int j = 0; j < m.n; j++) {
        xs[j] = (float)(j * m.dx);
        ya[j] = (float)m.e[j];
    }
    maxwell_glass(&m, 0.1, 1.5);
    for (int j = 0; j < m.n; j++) {
        yb[j] = (float)m.e[j];
    }
    Series pulse[] = {{"t = 0", ya, "#7f7f7f"}, {"t = 100", yb, "#1f77b4"}};
    plot("maxwell-pulse.svg", "A light pulse before and after it meets glass (n = 1.5, x >= 100)",
         "x", "E", m.n, pulse, 2);

    static float r[31], t[31], energy[31], fine_r[31], fine_t[31], coarse_r[31], coarse_t[31];
    for (int i = 0; i <= 30; i++) {
        double index = 1.0 + 0.05 * i;
        double fresnel_r = (1.0 - index) / (1.0 + index), fresnel_t = 2.0 / (1.0 + index);
        maxwell_glass(&m, 0.2, index);
        coarse_r[i] = (float)(1e3 * (maxwell_peak(&m, 0.0, 90.0).value - fresnel_r));
        coarse_t[i] = (float)(1e3 * (maxwell_peak(&m, 100.0, 200.0).value - fresnel_t));
        maxwell_glass(&m, 0.1, index);
        MaxwellPeak back = maxwell_peak(&m, 0.0, 90.0), on = maxwell_peak(&m, 100.0, 200.0);
        xs[i] = (float)index;
        r[i] = (float)back.value;
        t[i] = (float)on.value;
        energy[i] = (float)(back.value * back.value + index * on.value * on.value);
        fine_r[i] = (float)(1e3 * (back.value - fresnel_r));
        fine_t[i] = (float)(1e3 * (on.value - fresnel_t));
        if (i == 10 || i == 20) {
            char id[32], what[96];
            (void)snprintf(id, sizeof id, "maxwell-r-%.1f", index);
            (void)snprintf(what, sizeof what, "reflected peak at n = %.1f (theory (1-n)/(1+n))",
                           index);
            value(id, what, back.value, fresnel_r);
            (void)snprintf(id, sizeof id, "maxwell-t-%.1f", index);
            (void)snprintf(what, sizeof what, "transmitted peak at n = %.1f (theory 2/(1+n))",
                           index);
            value(id, what, on.value, fresnel_t);
            (void)snprintf(id, sizeof id, "maxwell-speed-%.1f", index);
            (void)snprintf(what, sizeof what, "speed of the transmitted peak at n = %.1f", index);
            value(id, what, (on.at - 100.0) / (m.time - 50.0), 1.0 / index);
            (void)snprintf(id, sizeof id, "maxwell-energy-%.1f", index);
            (void)snprintf(what, sizeof what, "r^2 + n t^2 of the peaks at n = %.1f", index);
            value(id, what, energy[i], 1.0);
        }
    }
    Series amplitudes[] = {{"transmitted peak", t, "#1f77b4"},
                           {"reflected peak", r, "#d62728"},
                           {"r^2 + n t^2", energy, "#2ca02c"}};
    plot("maxwell-amplitudes.svg", "Reflected and transmitted peaks of a unit pulse", "index n",
         "amplitude", 31, amplitudes, 3);
    Series errors[] = {{"transmitted, dx = 0.2", coarse_t, "#aec7e8"},
                       {"reflected, dx = 0.2", coarse_r, "#ff9896"},
                       {"transmitted, dx = 0.1", fine_t, "#1f77b4"},
                       {"reflected, dx = 0.1", fine_r, "#d62728"}};
    plot("maxwell-error.svg", "Measured peak minus Fresnel's formula", "index n",
         "1000 x difference", 31, errors, 4);
}

/* The pluck of tests/test_wave.c on a string of length 40 with c = 1. */
static double figure_pluck(double x) { return exp(-0.5 * pow((x - 14.0) / 1.5, 2.0)); }

static void string_to(Wave *w, double t)
{
    for (int k = (int)((t - w->time) / w->dt + 0.5); k > 0; k--) {
        wave_step(w);
    }
}

/* Largest difference from d'Alembert's formula at t = 30. */
static double string_error(double dx, double courant)
{
    static Wave w;
    if (wave_init(&w, (int)(40.0 / dx + 0.5) + 1, dx, 1.0, courant) != 0) {
        exit(1);
    }
    wave_release(&w, (WaveStart){figure_pluck, NULL});
    string_to(&w, 30.0);
    double worst = 0.0;
    for (int j = 0; j < w.n; j++) {
        double exact = wave_dalembert(&w, figure_pluck, j * w.dx);
        worst = fmax(worst, fabs(w.now[j] - exact));
    }
    return worst;
}

static void fig_string(void)
{
    static Wave w;
    static float at0[1001], at10[1001], at30[1001];
    if (wave_init(&w, 1001, 0.04, 1.0, 1.0) != 0) {
        exit(1);
    }
    wave_release(&w, (WaveStart){figure_pluck, NULL});
    float *const shots[] = {at0, at10, at30};
    const double times[] = {0.0, 10.0, 30.0};
    for (int k = 0; k < 3; k++) {
        string_to(&w, times[k]);
        for (int j = 0; j < w.n; j++) {
            xs[j] = (float)(j * w.dx);
            shots[k][j] = (float)w.now[j];
        }
    }
    Series pluck[] = {{"t = 0", at0, "#7f7f7f"},
                      {"t = 10, two halves", at10, "#1f77b4"},
                      {"t = 30, after one echo each", at30, "#d62728"}};
    plot("string-pluck.svg", "A string plucked at 14 and let go, c = 1", "position x", "u", w.n,
         pluck, 3);

    static float coarse[10], fine[10];
    for (int k = 0; k < 10; k++) {
        double courant = 0.1 * (k + 1);
        xs[k] = (float)courant;
        coarse[k] = (float)(1e4 * string_error(0.04, courant));
        fine[k] = (float)(1e4 * string_error(0.02, courant));
    }
    Series errors[] = {{"dx = 0.04", coarse, "#1f77b4"}, {"dx = 0.02", fine, "#d62728"}};
    plot("string-error.svg", "Largest difference from d'Alembert's formula at t = 30",
         "Courant number c dt / dx", "10000 x difference", 10, errors, 2);
    value("string-error-half", "largest gap to d'Alembert at t = 30, dx = 0.02, Courant number 0.5",
          string_error(0.02, 0.5), 0.0);
    value("string-error-one", "the same at the Courant number 1", string_error(0.02, 1.0), 0.0);
}

static void fig_quench(void)
{
    static Quench q;
    static float early[800], late[800], energy[121], walls[121];
    const double wall = 2.0 * sqrt(2.0) / 3.0;
    if (quench_init(&q, 800, 0.1, 1.0) != 0) {
        exit(1);
    }
    quench_noise(&q, 2);
    for (int t = 0; t <= 60; t++) {
        for (int j = 0; j < q.n && (t == 9 || t == 60); j++) {
            (t == 9 ? early : late)[j] = (float)q.phi[j];
        }
        for (int step = 0; step < 20 && t < 60; step++) {
            quench_step(&q);
        }
    }
    for (int j = 0; j < q.n; j++) {
        xs[j] = (float)(j * q.dx);
    }
    Series field[] = {{"t = 9, still choosing", early, "#ff7f0e"}, {"t = 60", late, "#1f77b4"}};
    plot("quench-field.svg", "A ring of length 80 chooses between -1 and +1 (seed 2)", "position x",
         "phi", q.n, field, 2);

    /* Eight rings of length 400, as in tests/test_quench.c. */
    double total = 0.0;
    int count = 0;
    for (unsigned seed = 1; seed <= 8; seed++) {
        if (quench_init(&q, 4000, 0.1, 1.0) != 0) {
            exit(1);
        }
        quench_noise(&q, seed);
        for (int t = 0; t <= 60; t++) {
            if (t >= 10) {
                xs[t - 10] = (float)t;
                energy[t - 10] += (float)(quench_energy(&q) / wall / 8.0);
                walls[t - 10] += (float)quench_walls(&q) / 8.0F;
            }
            for (int step = 0; step < 20 && t < 60; step++) {
                quench_step(&q);
            }
        }
        total += quench_energy(&q);
        count += quench_walls(&q);
    }
    Series fall[] = {{"energy / (2 sqrt(2) / 3)", energy, "#d62728"},
                     {"number of walls", walls, "#1f77b4"}};
    plot("quench-energy.svg", "Energy in units of one wall, mean of eight rings of length 400",
         "time t", "walls", 51, fall, 2);
    value("quench-energy-per-wall", "their energy per wall (theory 2 sqrt(2) / 3)", total / count,
          wall);

    if (quench_init(&q, 400, 0.1, 1.0) != 0) {
        exit(1);
    }
    for (int j = 0; j < 400; j++) {
        q.phi[j] = j >= 100 && j < 300 ? 1.0 : -1.0;
    }
    for (int step = 0; step < 1200; step++) {
        quench_step(&q);
    }
    value("quench-one-wall", "half the energy of two walls 20 apart", 0.5 * quench_energy(&q),
          wall);
}

int main(int argc, char **argv)
{
    (void)snprintf(dir, sizeof dir, "%s", argc > 1 ? argv[1] : "docs/theory/figures");
    values = fopen(path("values.md"), "w");
    if (!values) {
        (void)fprintf(stderr, "cannot write %s (does the directory exist?)\n", path("values.md"));
        return 1;
    }
    (void)fprintf(values,
                  "# Measured values\n\nGenerated by `make theory-figs` (`tests/theory_figs.c`). "
                  "Do not edit by hand.\n"
                  "Units: c = 1, lengths in units of the kink's rest width, energy in units "
                  "where the rest kink has 8.\n\n"
                  "| id | what | measured | theory | relative error |\n|---|---|---|---|---|\n");
    fig_potential();
    fig_kink();
    fig_contraction();
    fig_dispersion();
    fig_energy_error();
    fig_cfl();
    fig_push();
    fig_boundary();
    fig_position();
    fig_stop();
    fig_motor();
    fig_wobble();
    check_cue();
    fig_pair();
    fig_shift();
    fig_pair_conserved();
    fig_breather();
    fig_bound();
    fig_collision_grid();
    check_residual();
    fig_packet();
    fig_phi4();
    fig_kdv();
    fig_maxwell();
    fig_string();
    fig_quench();
    if (fclose(values) != 0) {
        return 1;
    }
    printf("theory figures written to %s\n", dir);
    return 0;
}

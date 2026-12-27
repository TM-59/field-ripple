#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <termios.h>
#include <time.h>
#include <unistd.h>

#include "field.h"
#include "gif.h"
#include "kdv.h"
#include "maxwell.h"
#include "packet.h"
#include "pair.h"
#include "phi4.h"
#include "quench.h"
#include "render.h"
#include "svg.h"
#include "wave.h"

#define PI 3.14159265358979323846
#define GRID 2000
#define DX 0.1
#define DT 0.05
#define TARGET 25.0

static float gradient_at(const Field *f, double x)
{
    double u = (x - f->x0) / f->dx;
    int j = (int)floor(u);
    if (j < 1 || j >= f->n - 2) {
        return 0.0f;
    }
    double a = field_gradient(f, j), b = field_gradient(f, j + 1);
    return (float)(a + (b - a) * (u - j));
}

/* Contracted profiles, energy conservation and the constant-force push, as CSV and SVG charts. */
static int headless(const char *dir)
{
    char path[512];
    Field f;
    double speeds[3] = {0.0, 0.6, 0.9};
    enum { M = 241 };
    static float s[M], prof[3][M];
    for (int i = 0; i < M; i++) {
        s[i] = -6.0f + 0.05f * (float)i;
    }
    for (int k = 0; k < 3; k++) {
        if (field_init(&f, (Grid){GRID, -100.0, DX, DT, 0})) {
            return 1;
        }
        field_set_kink(&f, (Kink){-20.0, speeds[k], 1});
        for (int n = 0; n < 400; n++) {
            field_step(&f);
        }
        double pos = field_kink_position(&f);
        for (int i = 0; i < M; i++) {
            prof[k][i] = gradient_at(&f, pos + s[i]);
        }
        field_free(&f);
    }
    (void)snprintf(path, sizeof path, "%s/profile.svg", dir);
    Series sp[] = {{"v = 0", prof[0], "#1f77b4"},
                   {"v = 0.6c", prof[1], "#ff7f0e"},
                   {"v = 0.9c", prof[2], "#d62728"}};
    if (svg_plot(
            path,
            &(Chart){"Kink energy density profile phi_x: Lorentz contraction", "x - X(t)", "phi_x"},
            s, M, sp, 3)) {
        return 1;
    }

    enum { N = 400 };
    static float t[N], de[N], vs[N], vt[N];
    double eps = 0.01, force = 2.0 * PI * eps, e0;
    if (field_init(&f, (Grid){GRID, -100.0, DX, DT, 0})) {
        return 1;
    }
    field_set_kink(&f, (Kink){-20.0, 0.8, 1});
    e0 = field_energy(&f);
    for (int i = 0; i < N; i++) {
        t[i] = (float)(i * 0.25);
        de[i] = (float)(field_energy(&f) / e0 - 1.0);
        for (int k = 0; k < 5; k++) {
            field_step(&f);
        }
    }
    field_free(&f);
    (void)snprintf(path, sizeof path, "%s/energy.svg", dir);
    Series se[] = {{"E / E0 - 1", de, "#2ca02c"}};
    if (svg_plot(path, &(Chart){"Energy conservation of a 0.8c kink", "t", "relative drift"}, t, N,
                 se, 1)) {
        return 1;
    }

    if (field_init(&f, (Grid){GRID, -100.0, DX, DT, 0})) {
        return 1;
    }
    f.eps = eps;
    field_set_kink(&f, (Kink){0.0, 0.0, 1});
    (void)snprintf(path, sizeof path, "%s/run.csv", dir);
    FILE *csv = fopen(path, "w");
    if (!csv) {
        return 1;
    }
    (void)fprintf(csv, "t,x,speed_sim,speed_theory\n");
    double prev = field_kink_position(&f);
    for (int i = 0; i < N; i++) {
        for (int k = 0; k < 5; k++) {
            field_step(&f);
        }
        double tt = (i + 1) * 0.25, x = field_kink_position(&f), p = force * tt;
        t[i] = (float)tt;
        vs[i] = (float)fabs((x - prev) / 0.25);
        vt[i] = (float)(p / sqrt(p * p + 64.0));
        prev = x;
        (void)fprintf(csv, "%.2f,%.4f,%.4f,%.4f\n", tt, x, vs[i], vt[i]);
    }
    if (fclose(csv) != 0) {
        return 1;
    }
    field_free(&f);
    (void)snprintf(path, sizeof path, "%s/push.svg", dir);
    Series sv[] = {{"simulation", vs, "#d62728"}, {"theory p/E", vt, "#1f77b4"}};
    if (svg_plot(path,
                 &(Chart){"A constant bias pushes the kink: speed saturates below c", "t", "v"}, t,
                 N, sv, 2)) {
        return 1;
    }
    printf("v(t=100): sim %.3f, theory %.3f\n", vs[399], vt[399]);
    return 0;
}

static int snapshot(void)
{
    Field f;
    if (field_init(&f, (Grid){GRID, -100.0, DX, DT, 0})) {
        return 1;
    }
    field_set_kink(&f, (Kink){0.0, 0.8, 1});
    for (int n = 0; n < 200; n++) {
        field_step(&f);
    }
    static char buf[RENDER_COLS * RENDER_ROWS * 4];
    int ok = render_frame(&f, (RenderView){field_kink_position(&f), TARGET}, buf, sizeof buf) != 0;
    if (ok) {
        (void)fputs(buf, stdout);
    }
    field_free(&f);
    return ok ? 0 : 1;
}

static int gif_colour(char c) { return c == '|' ? 2 : 3; }

/* Scripted run: push the kink right with a bias field, then brake it near the target mark. */
static int gif_demo(const char *path)
{
    Field f;
    if (field_init(&f, (Grid){GRID, -100.0, DX, DT, 0})) {
        return 1;
    }
    field_set_kink(&f, (Kink){0.0, 0.0, 1});
    unsigned char pal[GIF_COLOURS][3] = {
        {8, 10, 24}, {235, 235, 235}, {255, 205, 60}, {90, 210, 255}};
    const int scale = 3, cw = RENDER_COLS * 6 * scale, ch = RENDER_ROWS * 9 * scale;
    static unsigned char px[RENDER_COLS * 6 * 3 * RENDER_ROWS * 9 * 3];
    static char buf[RENDER_COLS * RENDER_ROWS * 4];
    Gif *g = gif_open(path, cw, ch, pal, 6);
    if (!g) {
        return 1;
    }
    enum { MAX_FRAMES = 140, STEPS = 12 };
    double x = field_kink_position(&f), prev = x;
    int braking = 0;
    for (int k = 0; k < MAX_FRAMES; k++) {
        double v = (x - prev) / (STEPS * DT);
        if (!braking && x >= 12.0) {
            braking = 1;
        }
        if (braking && v <= 0.0) {
            break;
        }
        f.eps = braking ? 0.05 : -0.05;
        render_frame(&f, (RenderView){x, TARGET}, buf, sizeof buf);
        gif_draw_text(px, cw, ch, buf, scale, gif_colour);
        if (gif_frame(g, px, 0)) {
            return 1;
        }
        for (int n = 0; n < STEPS; n++) {
            field_step(&f);
        }
        prev = x;
        x = field_kink_position(&f);
    }
    f.eps = 0.0;
    render_frame(&f, (RenderView){x, TARGET}, buf, sizeof buf);
    gif_draw_text(px, cw, ch, buf, scale, gif_colour);
    if (gif_frame(g, px, 250)) {
        return 1;
    }
    printf("kink stopped at x=%.2f\n", x);
    field_free(&f);
    return gif_close(g) ? 1 : 0;
}

/* Colour index (1..15) for phi in [-2 pi, 2 pi]: blue below zero, black at zero, amber above. Index
 * 0 is the gap. */
static unsigned char map_colour(double phi)
{
    double u = phi / (2.0 * PI);
    if (u < -1.0) {
        u = -1.0;
    }
    if (u > 1.0) {
        u = 1.0;
    }
    int k = (int)lround(u * 7.0);
    return (unsigned char)(8 + k);
}

/* Space-time maps written as one still GIF: left, a kink-antikink pair at v = 0.5 from the exact
 * solution at t = -40 to t = 40; right, a breather at omega = 0.3 over two periods. x runs across
 * (-20..20), t runs down. */
static int collide(const char *dir)
{
    enum { PW = 320, PH = 320, GAP = 16, W = 2 * PW + GAP };
    static unsigned char px[W * PH];
    unsigned char pal[GIF_COLOURS][3];
    pal[0][0] = 246;
    pal[0][1] = 246;
    pal[0][2] = 246;
    for (int k = -7; k <= 7; k++) {
        double a = abs(k) / 7.0;
        unsigned char *c = pal[8 + k];
        c[0] = (unsigned char)(k > 0 ? 20 + 235 * a : 20 + 40 * a);
        c[1] = (unsigned char)(k > 0 ? 20 + 165 * a : 20 + 150 * a);
        c[2] = (unsigned char)(k > 0 ? 20 + 40 * a : 20 + 235 * a);
    }
    memset(px, 0, sizeof px);
    for (int panel = 0; panel < 2; panel++) {
        Field f;
        if (field_init(&f, (Grid){1201, -60.0, DX, DT, 0})) {
            return 1;
        }
        double t0 = panel == 0 ? -40.0 : 0.0, span = panel == 0 ? 80.0 : 2.0 * 2.0 * PI / 0.3;
        if (panel == 0) {
            field_set_pair(&f, 0.5, t0);
        } else {
            field_set_breather(&f, (Breather){0.3, 0.0, 0.0});
        }
        int total = (int)lround(span / DT), done = 0;
        for (int row = 0; row < PH; row++) {
            int target = (int)lround((double)total * row / (PH - 1));
            for (; done < target; done++) {
                field_step(&f);
            }
            for (int c = 0; c < PW; c++) {
                px[row * W + panel * (PW + GAP) + c] =
                    map_colour(field_value_at(&f, -20.0 + 40.0 * (c + 0.5) / PW));
            }
        }
        field_free(&f);
    }
    char path[512];
    (void)snprintf(path, sizeof path, "%s/collision.gif", dir);
    Gif *g = gif_open(path, W, PH, pal, 100);
    if (!g || gif_frame(g, px, 0) || gif_close(g)) {
        return 1;
    }
    Speeds speeds;
    double shift = pair_measure_shift((PairTrial){0.5, DX}, &speeds);
    printf("pair v=0.5 measured shift %.5f, theory %.5f; speeds %.5f -> %.5f\n", shift,
           sg_pair_shift(0.5), speeds.in, speeds.out);
    printf("breather omega=0.3 measured %.6f\n",
           breather_measure_frequency((BreatherTrial){0.3, DX, 20}, NULL));
    return 0;
}

static struct termios saved;
static void restore(void)
{
    tcsetattr(STDIN_FILENO, TCSANOW, &saved);
    (void)fputs("\033[?25h", stdout);
}

static int play(void)
{
    if (!isatty(STDIN_FILENO)) {
        (void)fputs("interactive mode needs a terminal; try --snapshot\n", stderr);
        return 1;
    }
    Field f;
    if (field_init(&f, (Grid){GRID, -100.0, DX, DT, 0})) {
        return 1;
    }
    field_set_kink(&f, (Kink){0.0, 0.0, 1});
    tcgetattr(STDIN_FILENO, &saved);
    struct termios raw = saved;
    raw.c_lflag &= ~((tcflag_t)ICANON | (tcflag_t)ECHO);
    raw.c_cc[VMIN] = 0;
    raw.c_cc[VTIME] = 0;
    tcsetattr(STDIN_FILENO, TCSANOW, &raw);
    if (atexit(restore) != 0) {
        restore();
        return 1;
    }
    (void)fputs("\033[2J\033[?25l", stdout);

    static char buf[RENDER_COLS * RENDER_ROWS * 4];
    struct timespec tick = {0, 40 * 1000000L};
    double t = 0.0, prev_x = 0.0, v = 0.0;
    int paused = 0, frames = 0;
    for (;;) {
        char c;
        f.eps = 0.0;
        while (read(STDIN_FILENO, &c, 1) == 1) {
            if (c == 'q') {
                return 0;
            }
            if (c == 'p') {
                paused = !paused;
            }
            if (c == 'd') {
                f.eps = -0.01; /* a bias eps pushes the kink with force -2 pi eps */
            }
            if (c == 'a') {
                f.eps = 0.01;
            }
        }
        if (!paused) {
            for (int k = 0; k < 6; k++) {
                field_step(&f);
            }
            t += 6 * DT;
        }
        double x = field_kink_position(&f);
        if (!isnan(x) && frames++ % 5 == 0) {
            v = (x - prev_x) / (5 * 6 * DT);
            prev_x = x;
        }
        if (isnan(x)) {
            x = 0.0;
        }
        double gamma = fabs(v) < 0.999 ? 1.0 / sqrt(1.0 - v * v) : 1.0;
        render_frame(&f, (RenderView){x, TARGET}, buf, sizeof buf);
        printf("\033[H%s", buf);
        printf("t %6.1f  kink at %6.2f  v %+.3f  gamma %.2f  width ~ %.2f    \n", t, x, v, gamma,
               1.0 / gamma);
        puts("a/d push left/right  p pause  q quit    park the kink on the | mark");
        (void)fflush(stdout);
        if (fabs(x - TARGET) < 0.5 && fabs(v) < 0.03) {
            puts("\nParked on target!");
            return 0;
        }
        nanosleep(&tick, NULL);
    }
}

#define PK_COLS 78
#define PK_ROWS 9

/* A Klein-Gordon packet seen through a window that rides with its energy centre (^): the crests
 * slide forward through the packet at v_p - v_g. Prints the measured and the predicted speeds. */
/* What the packet view has measured so far: wavenumber, time, unwrapped carrier phase and the
 * energy centre at the start. */
typedef struct {
    double k, t, phase, start;
} PacketReadout;

static void packet_frame(const Field *f, PacketReadout m, const char *eol)
{
    double k = m.k, t = m.t, phase = m.phase, start = m.start;
    char g[PK_ROWS][PK_COLS + 1];
    for (int r = 0; r < PK_ROWS; r++) {
        memset(g[r], r == PK_ROWS / 2 ? '-' : ' ', PK_COLS);
        g[r][PK_COLS] = '\0';
    }
    double centre = packet_centre(f), width = 160.0;
    for (int c = 0; c < PK_COLS; c++) {
        double x = centre - 0.5 * width + width * c / (PK_COLS - 1);
        int j = (int)lround((x - f->x0) / f->dx);
        j = ((j % f->n) + f->n) % f->n;
        const int half = PK_ROWS / 2;
        int r = half - (int)lround(f->cur[j] / 1e-3 * half);
        if (r >= 0 && r < PK_ROWS) {
            g[r][c] = '*';
        }
    }
    for (int r = 0; r < PK_ROWS; r++) {
        printf(" %s%s", g[r], eol);
    }
    printf(" %*s^ energy centre%s", PK_COLS / 2, "", eol);
    double omega = sqrt(1.0 + k * k);
    double vg = t > 0.0 ? (centre - start) / t : NAN, vp = t > 0.0 ? phase / (k * t) : NAN;
    printf("k %.2f  t %6.1f  group %.4f (k/w %.4f)  phase %.4f (w/k %.4f)  product %.4f%s", k, t,
           vg, k / omega, vp, omega / k, vg * vp, eol);
}

/* Klein-Gordon dispersion (handbook S35): change the wavenumber of a packet and read its group
 * and phase speeds. Without a terminal it runs k = 1 for 60 time units and prints once. */
static int packet_view(void)
{
    Field f;
    if (field_init(&f, (Grid){8192, -204.8, 0.05, 0.025, 1})) {
        return 1;
    }
    double k = 1.0, t = 0.0, phase = 0.0, last = 0.0, start = 0.0;
    int tty = isatty(STDIN_FILENO);
    if (tty) {
        tcgetattr(STDIN_FILENO, &saved);
        struct termios raw = saved;
        raw.c_lflag &= ~((tcflag_t)ICANON | (tcflag_t)ECHO);
        raw.c_cc[VMIN] = 0;
        raw.c_cc[VTIME] = 0;
        tcsetattr(STDIN_FILENO, TCSANOW, &raw);
        if (atexit(restore) != 0) {
            restore();
            field_free(&f);
            return 1;
        }
        (void)fputs("\033[2J\033[?25l", stdout);
    }
    int reset = 1;
    struct timespec tick = {0, 40 * 1000000L};
    for (;;) {
        char c;
        while (tty && read(STDIN_FILENO, &c, 1) == 1) {
            if (c == 'q') {
                field_free(&f);
                return 0;
            }
            if (c == 'w' && k < 2.99) {
                k += 0.25;
                reset = 1;
            }
            if (c == 's' && k > 0.26) {
                k -= 0.25;
                reset = 1;
            }
            if (c == 'r') {
                reset = 1;
            }
        }
        if (reset) {
            (void)packet_set(&f, (PacketSpec){1e-3, k, 20.0, -100.0});
            t = 0.0;
            phase = 0.0;
            last = packet_phase(&f, k);
            start = packet_centre(&f);
            reset = 0;
        }
        for (int s = 0; s < 20; s++) {
            field_step(&f);
        }
        t += 20 * f.dt;
        double p = packet_phase(&f, k);
        phase += remainder(p - last, 2.0 * PI);
        last = p;
        if (t > 150.0) {
            reset = 1; /* before the packet wraps round the periodic line */
        }
        if (!tty && t < 60.0) {
            continue;
        }
        if (tty) {
            (void)fputs("\033[H", stdout);
        }
        packet_frame(&f, (PacketReadout){k, t, phase, start}, tty ? "\033[K\n" : "\n");
        if (!tty) {
            field_free(&f);
            return 0;
        }
        puts(" w / s wavenumber +- 0.25   r restart   q quit\033[K");
        (void)fflush(stdout);
        nanosleep(&tick, NULL);
    }
}

#define P4_COLS 78
#define P4_ROWS 9

/* One frame of the phi^4 view: the field over x in [-40, 40] (row 0 is +1, the bottom row -1),
 * the time, the closing speed and the energy against two moving kinks. */
static void phi4_frame(const Phi4 *f, double speed, double t, const char *eol)
{
    char g[P4_ROWS][P4_COLS + 1];
    for (int r = 0; r < P4_ROWS; r++) {
        memset(g[r], r == P4_ROWS / 2 ? '-' : ' ', P4_COLS);
        g[r][P4_COLS] = '\0';
    }
    const int half = P4_ROWS / 2;
    for (int c = 0; c < P4_COLS; c++) {
        double x = -40.0 + 80.0 * c / (P4_COLS - 1);
        int j = (int)lround((x - f->x0) / f->dx);
        j = j < 0 ? 0 : (j >= f->n ? f->n - 1 : j);
        int r = half - (int)lround(f->cur[j] * half);
        if (r >= 0 && r < P4_ROWS) {
            g[r][c] = '*';
        }
    }
    for (int r = 0; r < P4_ROWS; r++) {
        printf(" %s%s", g[r], eol);
    }
    double two = 2.0 / sqrt(1.0 - speed * speed) * 2.0 * sqrt(2.0) / 3.0;
    printf("t %6.1f  closing at %.2f c each  energy %.6f  (2 gamma E_K %.6f)%s", t, speed,
           phi4_energy(f), two, eol);
}

/* The phi^4 kink (handbook S36): send a kink and an antikink at each other and watch them
 * bounce or merge. Without a terminal it runs a pair at 0.3 c for 60 time units and prints once. */
static int phi4_view(void)
{
    Phi4 f;
    if (phi4_init(&f, (Grid){8001, -80.0, 0.02, 0.01, 0}, 1.0) != 0) {
        return 1;
    }
    int tty = isatty(STDIN_FILENO), tenths = 3, reset = 1;
    double t = 0.0;
    if (tty) {
        tcgetattr(STDIN_FILENO, &saved);
        struct termios raw = saved;
        raw.c_lflag &= ~((tcflag_t)ICANON | (tcflag_t)ECHO);
        raw.c_cc[VMIN] = 0;
        raw.c_cc[VTIME] = 0;
        tcsetattr(STDIN_FILENO, TCSANOW, &raw);
        if (atexit(restore) != 0) {
            restore();
            phi4_free(&f);
            return 1;
        }
        (void)fputs("\033[2J\033[?25l", stdout);
    }
    struct timespec tick = {0, 40 * 1000000L};
    for (;;) {
        char c;
        while (tty && read(STDIN_FILENO, &c, 1) == 1) {
            if (c == 'q') {
                phi4_free(&f);
                return 0;
            }
            if (c == 'w' && tenths < 9) {
                tenths++;
                reset = 1;
            }
            if (c == 's' && tenths > 1) {
                tenths--;
                reset = 1;
            }
            if (c == 'r') {
                reset = 1;
            }
        }
        if (reset) {
            phi4_set_pair(&f, (Phi4Pair){20.0, tenths / 10.0});
            t = 0.0;
            reset = 0;
        }
        for (int k = 0; k < 20; k++) {
            phi4_step(&f);
        }
        t += 20 * f.dt;
        if (t > 150.0) {
            reset = 1; /* before radiation comes back from the ends */
        }
        if (!tty && t < 60.0) {
            continue;
        }
        if (tty) {
            (void)fputs("\033[H", stdout);
        }
        phi4_frame(&f, tenths / 10.0, t, tty ? "\033[K\n" : "\n");
        if (!tty) {
            phi4_free(&f);
            return 0;
        }
        puts(" w / s closing speed +- 0.1 c   r restart   q quit\033[K");
        (void)fflush(stdout);
        nanosleep(&tick, NULL);
    }
}

#define KDV_COLS 70
#define KDV_ROWS 12
#define KDV_GRID 467 /* points 0.15 apart: a line 70 long, one column of the view per unit */

/* Two solitons on flat water: the tall one (kappa in tenths) behind the small one. */
static int kdv_start(Kdv *k, int tall)
{
    if (kdv_init(k, KDV_GRID, 0.15) != 0 || kdv_add_soliton(k, tall / 10.0, 10.0) != 0) {
        return -1;
    }
    return kdv_add_soliton(k, 0.5, 25.0);
}

/* One frame of the KdV view: the water as columns (each row 0.25 high), then the time, the
 * highest crest and the two conserved sums. */
static void kdv_frame(const Kdv *k, const char *eol)
{
    double top[KDV_COLS] = {0.0};
    for (int j = 0; j < k->n; j++) {
        int c = (int)(j * k->dx);
        if (c >= 0 && c < KDV_COLS) {
            top[c] = fmax(top[c], k->now[j]);
        }
    }
    for (int r = KDV_ROWS; r >= 1; r--) {
        char line[KDV_COLS + 1];
        for (int c = 0; c < KDV_COLS; c++) {
            line[c] = top[c] >= 0.25 * r - 0.125 ? '#' : ' ';
        }
        line[KDV_COLS] = '\0';
        printf(" %s%s", line, eol);
    }
    char floor_line[KDV_COLS + 1];
    memset(floor_line, '~', KDV_COLS);
    floor_line[KDV_COLS] = '\0';
    printf(" %s%s", floor_line, eol);
    KdvCrest crest = {0.0, 0.0};
    (void)kdv_crest(k, 0.0, KDV_COLS, &crest);
    printf("t %5.2f   highest crest %.3f at x = %.2f   mass %.4f   momentum %.4f%s", k->time,
           crest.height, crest.at, kdv_mass(k), kdv_momentum(k), eol);
}

/* KdV solitons (handbook S37): a tall soliton overtakes a small one and both come out
 * unchanged. Without a terminal it prints the water at the start, at the centre of the
 * collision (t = 4.46, where the single hump is lowest) and at t = 10. */
static int kdv_view(void)
{
    static Kdv k;
    int tall = 10;
    if (kdv_start(&k, tall) != 0) {
        return 1;
    }
    if (!isatty(STDIN_FILENO)) {
        kdv_frame(&k, "\n");
        (void)kdv_run(&k, 4.46);
        kdv_frame(&k, "\n");
        (void)kdv_run(&k, 5.54);
        kdv_frame(&k, "\n");
        return 0;
    }
    tcgetattr(STDIN_FILENO, &saved);
    struct termios raw = saved;
    raw.c_lflag &= ~((tcflag_t)ICANON | (tcflag_t)ECHO);
    raw.c_cc[VMIN] = 0;
    raw.c_cc[VTIME] = 0;
    tcsetattr(STDIN_FILENO, TCSANOW, &raw);
    if (atexit(restore) != 0) {
        restore();
        return 1;
    }
    (void)fputs("\033[2J\033[?25l", stdout);
    int paused = 0;
    struct timespec tick = {0, 50 * 1000000L};
    for (;;) {
        char c;
        int again = 0;
        while (read(STDIN_FILENO, &c, 1) == 1) {
            if (c == 'q') {
                return 0;
            }
            if (c == 'p') {
                paused = !paused;
            }
            if (c == 'r') {
                again = 1;
            }
            if (c == 'w' && tall < 12) {
                tall++;
                again = 1;
            }
            if (c == 's' && tall > 7) {
                tall--;
                again = 1;
            }
        }
        if (again && kdv_start(&k, tall) != 0) {
            return 1;
        }
        if (!paused) {
            (void)kdv_run(&k, 0.05);
        }
        (void)fputs("\033[H", stdout);
        kdv_frame(&k, "\033[K\n");
        printf("tall soliton: kappa %.1f, height %.2f, speed %.2f   small: height 0.50, speed "
               "1.00\033[K\n",
               tall / 10.0, 0.02 * tall * tall, 0.04 * tall * tall);
        puts("w/s taller / lower soliton  r start again  p pause  q quit\033[K");
        (void)fflush(stdout);
        nanosleep(&tick, NULL);
    }
}

#define GLASS_COLS 80
#define GLASS_TOP 8    /* rows above the axis, each 1/8 high */
#define GLASS_BOTTOM 4 /* rows below it */
#define GLASS_EDGE 100.0
#define GLASS_END 140.0 /* before an echo from either end is back at the glass */

/* A pulse of height 1 at x = 50 on its way to glass of index tenths / 10 that fills x >= 100. */
static int glass_start(Maxwell *m, int tenths)
{
    if (maxwell_init(m, 2001, 0.1, tenths / 10.0, GLASS_EDGE) != 0) {
        return -1;
    }
    return maxwell_pulse(m, 50.0, 4.0);
}

/* One frame of the glass view: E as bars above and below the axis, the glass dotted, then the time
 * and the reflected and transmitted peaks against Fresnel's formulas. */
static void glass_frame(const Maxwell *m, int tenths, const char *eol)
{
    double bar[GLASS_COLS] = {0.0};
    double column = m->dx * (m->n - 1) / GLASS_COLS;
    for (int j = 0; j < m->n; j++) {
        int c = (int)(j * m->dx / column);
        if (c < GLASS_COLS && fabs(m->e[j]) > fabs(bar[c])) {
            bar[c] = m->e[j];
        }
    }
    for (int r = GLASS_TOP; r >= -GLASS_BOTTOM; r--) {
        char line[GLASS_COLS + 1];
        for (int c = 0; c < GLASS_COLS; c++) {
            int filled = r > 0 ? 8.0 * bar[c] >= r - 0.5 : 8.0 * bar[c] <= r + 0.5;
            line[c] = (char)(c * column >= GLASS_EDGE ? '.' : ' ');
            if (r == 0) {
                line[c] = '-';
            } else if (filled) {
                line[c] = '#';
            }
        }
        line[GLASS_COLS] = '\0';
        printf(" %s%s", line, eol);
    }
    double index = tenths / 10.0;
    printf("t %6.1f   vacuum | glass n = %.1f, light runs at %.3f%s", m->time, index, 1.0 / index,
           eol);
    /* The two pulses are clear of each other and of the surface 40 time units after the meeting. */
    if (m->time >= 90.0) {
        MaxwellPeak back = maxwell_peak(m, 0.0, GLASS_EDGE - 10.0);
        MaxwellPeak on = maxwell_peak(m, GLASS_EDGE, 200.0);
        printf(
            "reflected %+.4f (Fresnel %+.4f)   transmitted %+.4f (Fresnel %+.4f)   energy %.4f%s",
            back.value, (1.0 - index) / (1.0 + index), on.value, 2.0 / (1.0 + index),
            back.value * back.value + index * on.value * on.value, eol);
    } else {
        printf("the pulse has not split yet%s", eol);
    }
}

/* A light pulse meets glass (handbook S38): part of it bounces back upside down, the rest goes on
 * slower and shorter. Without a terminal it prints t = 0, 50 and 100; an index in tenths can follow
 * the option. */
static int glass_view(const char *option)
{
    static Maxwell m;
    int tenths = option ? (int)strtol(option, NULL, 10) : 15;
    if (tenths < 10 || tenths > 30 || glass_start(&m, tenths) != 0) {
        (void)fputs("--maxwell takes the refractive index in tenths, 10 to 30\n", stderr);
        return 1;
    }
    if (!isatty(STDIN_FILENO)) {
        glass_frame(&m, tenths, "\n");
        for (int stop = 1000; stop <= 2000; stop += 1000) {
            for (int step = 0; step < 1000; step++) {
                maxwell_step(&m);
            }
            glass_frame(&m, tenths, "\n");
        }
        return 0;
    }
    tcgetattr(STDIN_FILENO, &saved);
    struct termios raw = saved;
    raw.c_lflag &= ~((tcflag_t)ICANON | (tcflag_t)ECHO);
    raw.c_cc[VMIN] = 0;
    raw.c_cc[VTIME] = 0;
    tcsetattr(STDIN_FILENO, TCSANOW, &raw);
    if (atexit(restore) != 0) {
        restore();
        return 1;
    }
    (void)fputs("\033[2J\033[?25l", stdout);
    int paused = 0;
    struct timespec tick = {0, 50 * 1000000L};
    for (;;) {
        char c;
        int again = 0;
        while (read(STDIN_FILENO, &c, 1) == 1) {
            if (c == 'q') {
                return 0;
            }
            if (c == 'p') {
                paused = !paused;
            }
            if (c == 'r') {
                again = 1;
            }
            if (c == 'w' && tenths < 30) {
                tenths++;
                again = 1;
            }
            if (c == 's' && tenths > 10) {
                tenths--;
                again = 1;
            }
        }
        if (again && glass_start(&m, tenths) != 0) {
            return 1;
        }
        for (int step = 0; step < 16 && !paused && m.time < GLASS_END; step++) {
            maxwell_step(&m);
        }
        (void)fputs("\033[H", stdout);
        glass_frame(&m, tenths, "\033[K\n");
        puts("w/s denser / thinner glass  r send a new pulse  p pause  q quit\033[K");
        (void)fflush(stdout);
        nanosleep(&tick, NULL);
    }
}

#define STRING_COLS 80
#define STRING_ROWS 6 /* rows above and below the rest position, each 1/6 high */
#define STRING_END 80.0

/* Where the string of the view is plucked; the triangle takes its corner from here. */
static double string_pluck_at = 20.0;

/* A finger's width of string lifted into a triangle of height 1, the rest at rest. */
static double string_pluck(double x) { return fmax(0.0, 1.0 - fabs(x - string_pluck_at) / 5.0); }

/* A string 40 long with c = 1 and Courant number 1, plucked. */
static int string_start(Wave *w)
{
    if (wave_init(w, 401, 0.1, 1.0, 1.0) != 0) {
        return -1;
    }
    wave_release(w, string_pluck, NULL);
    return 0;
}

/* One frame of the string view: the displacement, the time and the largest difference from
 * d'Alembert's formula. */
static void string_frame(const Wave *w, const char *eol)
{
    char row[2 * STRING_ROWS + 1][STRING_COLS + 1];
    for (int r = 0; r <= 2 * STRING_ROWS; r++) {
        memset(row[r], ' ', STRING_COLS);
        row[r][STRING_COLS] = '\0';
    }
    for (int c = 0; c < STRING_COLS; c++) {
        double u = w->now[(c * 5) + 2];
        int r = STRING_ROWS - (int)lround(STRING_ROWS * u);
        if (r >= 0 && r <= 2 * STRING_ROWS) {
            row[r][c] = 'o';
        }
    }
    for (int r = 0; r <= 2 * STRING_ROWS; r++) {
        printf(" %c%s%c%s", r == STRING_ROWS ? '|' : ' ', row[r], r == STRING_ROWS ? '|' : ' ',
               eol);
    }
    double worst = 0.0;
    for (int j = 0; j < w->n; j++) {
        double exact = wave_dalembert(w, string_pluck, j * w->dx, w->time);
        worst = fmax(worst, fabs(w->now[j] - exact));
    }
    printf("t %5.1f of the period 80   plucked at %.0f of 40   largest gap to d'Alembert %.1e%s",
           w->time, string_pluck_at, worst, eol);
}

/* The plucked string (handbook S39): two halves part, come back upside down and meet again. Without
 * a terminal it prints t = 0, 10, 30 and 40. */
static int string_view(void)
{
    static Wave w;
    if (string_start(&w) != 0) {
        return 1;
    }
    if (!isatty(STDIN_FILENO)) {
        for (int step = 0; step <= 400; step++) {
            if (step == 0 || step == 100 || step == 300 || step == 400) {
                string_frame(&w, "\n");
            }
            wave_step(&w);
        }
        return 0;
    }
    tcgetattr(STDIN_FILENO, &saved);
    struct termios raw = saved;
    raw.c_lflag &= ~((tcflag_t)ICANON | (tcflag_t)ECHO);
    raw.c_cc[VMIN] = 0;
    raw.c_cc[VTIME] = 0;
    tcsetattr(STDIN_FILENO, TCSANOW, &raw);
    if (atexit(restore) != 0) {
        restore();
        return 1;
    }
    (void)fputs("\033[2J\033[?25l", stdout);
    int paused = 0;
    struct timespec tick = {0, 50 * 1000000L};
    for (;;) {
        char c;
        int again = 0;
        while (read(STDIN_FILENO, &c, 1) == 1) {
            if (c == 'q') {
                return 0;
            }
            if (c == 'p') {
                paused = !paused;
            }
            if (c == ' ') {
                again = 1;
            }
            if ((c == 'a' && string_pluck_at > 5.0) || (c == 'd' && string_pluck_at < 35.0)) {
                string_pluck_at += c == 'a' ? -1.0 : 1.0;
                again = 1;
            }
        }
        if (again && string_start(&w) != 0) {
            return 1;
        }
        /* The motion repeats after one period, so the view starts over there. */
        if (w.time > STRING_END - 0.05 && string_start(&w) != 0) {
            return 1;
        }
        for (int step = 0; step < 3 && !paused; step++) {
            wave_step(&w);
        }
        (void)fputs("\033[H", stdout);
        string_frame(&w, "\033[K\n");
        puts("a/d move the finger  space pluck again  p pause  q quit\033[K");
        (void)fflush(stdout);
        nanosleep(&tick, NULL);
    }
}

#define QUENCH_COLS 80
#define QUENCH_ROWS 18 /* one row of history per unit of time */

static int quench_start(Quench *q, unsigned seed)
{
    if (quench_init(q, 800, 0.1, 1.0) != 0) {
        return -1;
    }
    quench_noise(q, 0.01, seed);
    return 0;
}

/* One row of the history: '#' near +1, '.' near -1, ' ' undecided. */
static void quench_row(const Quench *q, char row[QUENCH_COLS + 1])
{
    for (int c = 0; c < QUENCH_COLS; c++) {
        double phi = q->phi[(c * 10) + 5];
        row[c] = '.';
        if (phi > -0.5) {
            row[c] = phi < 0.5 ? ' ' : '#';
        }
    }
    row[QUENCH_COLS] = '\0';
}

static void quench_status(const Quench *q, const char *eol)
{
    int walls = quench_walls(q);
    printf("t %5.1f   walls %2d   energy %7.4f   %d walls at rest hold %7.4f%s", q->time, walls,
           quench_energy(q), walls, walls * 2.0 * sqrt(2.0) / 3.0, eol);
}

/* Spontaneous symmetry breaking (handbook S40): a field at the top of the double well chooses
 * between -1 and +1, and the domains through time run down the screen. Without a terminal it
 * prints one quench up to t = 40. */
static int quench_view(void)
{
    static Quench q;
    static char rows[QUENCH_ROWS][QUENCH_COLS + 1];
    unsigned seed = 1;
    int used = 0;
    if (quench_start(&q, seed) != 0) {
        return 1;
    }
    if (!isatty(STDIN_FILENO)) {
        for (int step = 0; step <= 800; step++) {
            if (step % 40 == 0) {
                quench_row(&q, rows[0]);
                printf("%4.0f %s\n", q.time, rows[0]);
            }
            if (step < 800) {
                quench_step(&q);
            }
        }
        quench_status(&q, "\n");
        return 0;
    }
    tcgetattr(STDIN_FILENO, &saved);
    struct termios raw = saved;
    raw.c_lflag &= ~((tcflag_t)ICANON | (tcflag_t)ECHO);
    raw.c_cc[VMIN] = 0;
    raw.c_cc[VTIME] = 0;
    tcsetattr(STDIN_FILENO, TCSANOW, &raw);
    if (atexit(restore) != 0) {
        restore();
        return 1;
    }
    (void)fputs("\033[2J\033[?25l", stdout);
    int paused = 0;
    struct timespec tick = {0, 80 * 1000000L};
    for (;;) {
        char c;
        while (read(STDIN_FILENO, &c, 1) == 1) {
            if (c == 'q') {
                return 0;
            }
            if (c == 'p') {
                paused = !paused;
            }
            if (c == ' ') {
                used = 0;
                if (quench_start(&q, ++seed) != 0) {
                    return 1;
                }
            }
        }
        if (!paused) {
            if (used == QUENCH_ROWS) {
                memmove(rows[0], rows[1], sizeof rows - sizeof rows[0]);
                used--;
            }
            quench_row(&q, rows[used++]);
            for (int step = 0; step < 20; step++) {
                quench_step(&q);
            }
        }
        (void)fputs("\033[H", stdout);
        for (int r = 0; r < QUENCH_ROWS; r++) {
            printf("%s\033[K\n", r < used ? rows[r] : "");
        }
        quench_status(&q, "\033[K\n");
        printf("space quench again (seed %u)  p pause  q quit\033[K\n", seed);
        (void)fflush(stdout);
        nanosleep(&tick, NULL);
    }
}

int main(int argc, char **argv)
{
    if (argc > 1 && strcmp(argv[1], "--headless") == 0) {
        return headless(argc > 2 ? argv[2] : ".");
    }
    if (argc > 1 && strcmp(argv[1], "--snapshot") == 0) {
        return snapshot();
    }
    if (argc > 1 && strcmp(argv[1], "--collide") == 0) {
        return collide(argc > 2 ? argv[2] : ".");
    }
    if (argc > 1 && strcmp(argv[1], "--kdv") == 0) {
        return kdv_view();
    }
    if (argc > 1 && strcmp(argv[1], "--quench") == 0) {
        return quench_view();
    }
    if (argc > 1 && strcmp(argv[1], "--string") == 0) {
        return string_view();
    }
    if (argc > 1 && strcmp(argv[1], "--maxwell") == 0) {
        return glass_view(argc > 2 ? argv[2] : NULL);
    }
    if (argc > 1 && strcmp(argv[1], "--phi4") == 0) {
        return phi4_view();
    }
    if (argc > 1 && strcmp(argv[1], "--packet") == 0) {
        return packet_view();
    }
    if (argc > 1 && strcmp(argv[1], "--gif") == 0) {
        return gif_demo(argc > 2 ? argv[2] : "demo.gif");
    }
    return play();
}

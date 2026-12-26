#ifndef KDV_H
#define KDV_H

/* The Korteweg-de Vries equation u_t + 6 u u_x + u_xxx = 0 on a periodic line (handbook page 9),
 * stepped with Zabusky and Kruskal's leapfrog scheme. */
enum { KDV_POINTS = 2048 };

typedef struct {
    int n;     /* grid points, 16 .. KDV_POINTS */
    double dx; /* spacing; the line is n dx long and closes on itself */
    double dt; /* time step, set by the first kdv_run from the field's height */
    double time;
    double now[KDV_POINTS];    /* u at the present time */
    double before[KDV_POINTS]; /* u one step earlier */
} Kdv;

/* Flat water on n points dx apart. Returns 0, or -1 for a grid out of range. */
int kdv_init(Kdv *k, int n, double dx);

/* Adds the soliton 2 kappa^2 sech^2(kappa (x - centre)) to the present field. It may only be
 * used before the first kdv_run. Returns 0, or -1 for a kappa that is not positive, a centre off
 * the line or a field already running. */
int kdv_add_soliton(Kdv *k, double kappa, double centre);

/* Advances the field by at least `span` (a whole number of steps). Returns 0, or -1 for a span
 * that is not positive and finite. */
int kdv_run(Kdv *k, double span);

/* The integral of u (the "mass") and of u^2 / 2 (the "momentum") along the line. */
double kdv_mass(const Kdv *k);
double kdv_momentum(const Kdv *k);

typedef struct {
    double at;     /* position of the crest, between grid points by a parabola through three */
    double height; /* and its height */
} KdvCrest;

/* The highest crest among the grid points with from <= x <= to. Returns 0, or -1 when the range
 * holds no grid point. */
int kdv_crest(const Kdv *k, double from, double to, KdvCrest *crest);

#endif

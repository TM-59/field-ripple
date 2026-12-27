#ifndef WAVE_H
#define WAVE_H

/* A stretched string clamped at both ends, u_tt = c^2 u_xx (handbook S39). */
enum { WAVE_POINTS = 4096 };
typedef struct {
    int n; /* nodes, the two clamped ends included */
    double dx, dt, speed, time;
    double now[WAVE_POINTS], before[WAVE_POINTS];
} Wave;

/* A function of the position along the string. */
typedef double (*WaveShape)(double x);

/* A flat string at rest with dt = courant dx / speed. Returns 0, or -1 for fewer than 3 or too many
 * nodes, a non-positive dx or speed, or a Courant number outside (0, 1]. */
int wave_init(Wave *w, int n, double dx, double speed, double courant);

/* The state at t = 0; NULL stands for zero. */
typedef struct {
    WaveShape displacement, velocity;
} WaveStart;

void wave_release(Wave *w, WaveStart start);

void wave_step(Wave *w);

/* d'Alembert's formula at x and the time of w for a string of the length and speed of w released at
 * rest from the displacement, which is continued as an odd function of period 2 L. */
double wave_dalembert(const Wave *w, WaveShape displacement, double x);

#endif

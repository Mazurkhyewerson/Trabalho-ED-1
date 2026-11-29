/*
 * tempo.h - Medição de tempo em milissegundos (alta resolução).
 * Funciona em Windows (QueryPerformanceCounter) e Linux/macOS (clock_gettime).
 */
#ifndef TEMPO_H
#define TEMPO_H

#ifdef _WIN32
    #include <windows.h>
    /* Contador de alta precisão do Windows: ticks / frequência = segundos */
    static double agora_ms(void) {
        LARGE_INTEGER freq, cont;
        QueryPerformanceFrequency(&freq);
        QueryPerformanceCounter(&cont);
        return (double)cont.QuadPart * 1000.0 / (double)freq.QuadPart;
    }
#else
    #define _POSIX_C_SOURCE 199309L   /* libera clock_gettime mesmo com -std=c99/c11 */
    #include <time.h>
    /* CLOCK_MONOTONIC nunca "volta" nem sofre ajuste de relógio: ideal para cronometrar */
    static double agora_ms(void) {
        struct timespec t;
        clock_gettime(CLOCK_MONOTONIC, &t);
        return (double)t.tv_sec * 1000.0 + (double)t.tv_nsec / 1e6;
    }
#endif

#endif

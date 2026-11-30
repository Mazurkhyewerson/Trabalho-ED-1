/*
 * benchmark.h - Execução dos testes: teste único (menu) e benchmark completo.
 */
#ifndef BENCHMARK_H
#define BENCHMARK_H

#include "vetor.h"
#include "sort.h"
#include "tempo.h"

/* Tamanhos solicitados no trabalho */
#define NUM_TAMANHOS 5
static const int TAMANHOS[NUM_TAMANHOS] = { 100, 1000, 10000, 100000, 1000000 };

/* Cronometra UMA ordenação. Restaura o vetor a partir do backup (para que todos os
 * algoritmos ordenem exatamente os mesmos dados) e mede apenas a chamada da função,
 * do início ao término, assim como solicitado no trabalho. */
static double cronometrar(FuncaoOrdenacao ordenar, const int *backup, int *trabalho, int n) {
    copiar(trabalho, backup, n);                /* restaura o vetor original */
    double inicio = agora_ms();
    ordenar(trabalho, n);
    double fim = agora_ms();
    if (!esta_ordenado(trabalho, n)) {          /* conferência fora da medição */
        fprintf(stderr, "ERRO: o vetor nao ficou ordenado!\n");
        exit(1);
    }
    return fim - inicio;
}

/* Teste único: gera o vetor, guarda o backup e roda os 3 algoritmos mostrando o tempo */
static void executar_teste(TipoVetor tipo, int n) {
    if (n < 1 || n > TAMANHO_MAXIMO) {          /* recusa tamanhos fora do limite */
        printf("Tamanho invalido: use de 1 ate %d elementos.\n", TAMANHO_MAXIMO);
        return;
    }
    int *backup = criar_vetor(n);               /* cópia intacta do vetor gerado */
    int *trabalho = criar_vetor(n);             /* vetor que de fato é ordenado */
    preencher(backup, n, tipo);

    printf("\nVetor %s com %d elementos\n", nome_tipo(tipo), n);
    for (int a = 0; a < NUM_ALGORITMOS; a++) {
        double ms = cronometrar(ALGORITMOS[a].funcao, backup, trabalho, n);
        printf("%-16s %14.3f ms\n", ALGORITMOS[a].nome, ms);
    }
    free(backup);
    free(trabalho);
}

/* Quantas vezes repetir cada teste (média): mais repetições onde o tempo é curto */
static int repeticoes(int n) {
    return n <= 1000 ? 10 : (n <= 10000 ? 3 : 1);
}

/* Em 1.000.000 de elementos os algoritmos O(n²) levam HORAS. Por isso, a menos que se use
 * a opção --completo, esse tamanho é ESTIMADO a partir do tamanho anterior: n 10x maior
 * => cerca de 100x mais tempo. Devolve o fator da estimativa (0 = medir de verdade).
 * Insertion e bubble no vetor crescente são O(n) e rápidos: esses sempre são medidos. */
static int fator_estimativa(int tipo, int algoritmo, int n, int completo, double anterior) {
    if (completo || n < TAMANHO_MAXIMO || anterior <= 0) return 0;
    if (tipo == CRESCENTE && algoritmo != 0) return 0;   /* algoritmo 0 = selection sort */
    return 100;
}

/* Benchmark: 3 tipos x tamanhos (até max_n) x 3 algoritmos.
 * Grava as médias em um arquivo JSON, que o site usa para desenhar os gráficos. */
static void executar_benchmark(int max_n, const char *arquivo, int completo) {
    if (max_n > TAMANHO_MAXIMO) max_n = TAMANHO_MAXIMO;   /* nunca passa de 1.000.000 */
    FILE *f = fopen(arquivo, "w");
    if (f == NULL) { perror("Nao foi possivel criar o arquivo"); return; }
    fprintf(f, "[\n");
    int primeiro = 1;

    for (int t = ALEATORIO; t <= DECRESCENTE; t++) {
        double anterior[NUM_ALGORITMOS] = { 0 };      /* média do tamanho anterior (base da estimativa) */
        for (int i = 0; i < NUM_TAMANHOS; i++) {
            int n = TAMANHOS[i], reps = repeticoes(n);
            if (n > max_n) continue;

            int fator[NUM_ALGORITMOS];
            for (int a = 0; a < NUM_ALGORITMOS; a++)
                fator[a] = fator_estimativa(t, a, n, completo, anterior[a]);

            int *backup = criar_vetor(n), *trabalho = criar_vetor(n);
            double soma[NUM_ALGORITMOS] = { 0 };
            for (int r = 0; r < reps; r++) {
                preencher(backup, n, (TipoVetor)t);   /* novo vetor aleatório a cada repetição */
                for (int a = 0; a < NUM_ALGORITMOS; a++)
                    if (!fator[a])                    /* só mede o que não foi marcado como estimado */
                        soma[a] += cronometrar(ALGORITMOS[a].funcao, backup, trabalho, n);
            }
            for (int a = 0; a < NUM_ALGORITMOS; a++) {
                double media = fator[a] ? anterior[a] * fator[a] : soma[a] / reps;
                anterior[a] = media;
                printf("%-11s n=%-8d %-16s %14.3f ms ", nome_tipo((TipoVetor)t), n, ALGORITMOS[a].nome, media);
                if (fator[a]) printf("(estimado)\n"); else printf("(media de %d)\n", reps);
                fprintf(f, "%s  {\"algoritmo\":\"%s\",\"tipo\":\"%s\",\"n\":%d,\"ms\":%.4f,\"repeticoes\":%d%s}",
                        primeiro ? "" : ",\n", ALGORITMOS[a].nome, nome_tipo((TipoVetor)t), n, media,
                        fator[a] ? 0 : reps, fator[a] ? ",\"estimado\":true" : "");
                primeiro = 0;
            }
            fflush(stdout);
            free(backup);
            free(trabalho);
        }
    }
    fprintf(f, "\n]\n");
    fclose(f);
    printf("\nResultados gravados em %s\n", arquivo);
}

#endif

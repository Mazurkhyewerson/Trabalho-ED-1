

   ////////   /////////  ///    ///  /////////  ///   ///  ///     ///  ////////   ////////   ///   ///
   ///   ///  ///        ////   ///  ///        ///   ///  ////   ////  ///  ///   ///   ///  ///  ///
   ////////   //////     /// // ///  ///        /////////  /// /// ///  ////////   ////////   //////
   ///   ///  ///        ///  /////  ///        ///   ///  ///  /  ///  ///  ///   ///   ///  ///  ///
   ////////   /////////  ///   ////  /////////  ///   ///  ///     ///  ///  ///   ///   ///  ///   ///


 // benchmark.h - Execucao dos testes
#ifndef BENCHMARK_H
#define BENCHMARK_H

#include "vetor.h"
#include "sort.h"
#include "tempo.h"

// O Tamanhos definido conforme pedido
#define NUM_TAMANHOS 5
static const int TAMANHOS[NUM_TAMANHOS] = { 100, 1000, 10000, 100000, 1000000 };

// Cronometra uma ordenacao. Restaura o vetor a partir do backup (para que todos os
// algoritmos ordenem exatamente os mesmos dados) e mede apenas a chamada da funcao,
// do inicio ao termino
static double cronometrar(FuncaoOrdenacao ordenar, const int *backup, int *trabalho, int n) {
    copiar(trabalho, backup, n);                // restaura o vetor original
    double inicio = agora_ms();
    ordenar(trabalho, n);
    double fim = agora_ms();
    if (!esta_ordenado(trabalho, n)) {          // confere fora da medicao
        fprintf(stderr, "ERRO: o vetor nao ficou ordenado!\n");
        exit(1);
    }
    return fim - inicio;
}

// gera o vetor,, guarda o backup e roda os 3 algoritmos mostrando o tempo
static void executar_teste(TipoVetor tipo, int n) {
    if (n < 1 || n > TAMANHO_MAXIMO) {          // recusa tamanhos fora do limite
        printf("Tamanho invalido: use de 1 ate %d elementos.\n", TAMANHO_MAXIMO);
        return;
    }
    int *backup = criar_vetor(n);               // copia intacta do vetor gerado
    int *trabalho = criar_vetor(n);             // vetor que de fato e ordenado
    preencher(backup, n, tipo);

    printf("\nVetor %s com %d elementos\n", nome_tipo(tipo), n);
    for (int a = 0; a < NUM_ALGORITMOS; a++) {
        double ms = cronometrar(ALGORITMOS[a].funcao, backup, trabalho, n);
        printf("%-16s %14.3f ms\n", ALGORITMOS[a].nome, ms);
    }
    free(backup);
    free(trabalho);
}

// Quantas vezes repetir cada teste (media): mais repeticoes onde o tempo e menor
static int repeticoes(int n) {
    return n <= 1000 ? 10 : (n <= 10000 ? 3 : 1);
}

// Com 1.000.000 de itens, algoritmos O(n²) demoram mais de uma hora para rodar.
// A menos que a flag --completo esteja ativa, o tempo nesse tamanho e estimado
// pelo anterior: aumentar n em 10x costuma multiplicar o tempo por aproximadamente 100x.
// Retorna o multiplicador da estimativa (0 significa rodar o benchmark de verdade).
// Insertion e bubble sort em vetor ja ordenado sao O(n), entao sempre medem de fato
static int fator_estimativa(int tipo, int algoritmo, int n, int completo, double anterior) {
    if (completo || n < TAMANHO_MAXIMO || anterior <= 0) return 0;
    if (tipo == CRESCENTE && algoritmo != 0) return 0;   // algoritmo 0 = selection sort
    return 100;
}

// Benchmark: 3 tipos x tamanhos (ate max_n) x 3 algoritmos.
// Grava as medias em um arquivo .json, que o site usa para desenhar os graficos.
static void executar_benchmark(int max_n, const char *arquivo, int completo) {
    if (max_n > TAMANHO_MAXIMO) max_n = TAMANHO_MAXIMO;   // nunca passa de 1.000.000
    FILE *f = fopen(arquivo, "w");
    if (f == NULL) { perror("Nao foi possivel criar o arquivo"); return; }
    fprintf(f, "[\n");
    int primeiro = 1;

    for (int t = ALEATORIO; t <= DECRESCENTE; t++) {
        double anterior[NUM_ALGORITMOS] = { 0 };      // media do tamanho anterior(estimativa)
        for (int i = 0; i < NUM_TAMANHOS; i++) {
            int n = TAMANHOS[i], reps = repeticoes(n);
            if (n > max_n) continue;

            int fator[NUM_ALGORITMOS];
            for (int a = 0; a < NUM_ALGORITMOS; a++)
                fator[a] = fator_estimativa(t, a, n, completo, anterior[a]);

            int *backup = criar_vetor(n), *trabalho = criar_vetor(n);
            double soma[NUM_ALGORITMOS] = { 0 };
            for (int r = 0; r < reps; r++) {
                preencher(backup, n, (TipoVetor)t);   // novo vetor aleatorio a cada repeticao
                for (int a = 0; a < NUM_ALGORITMOS; a++)
                    if (!fator[a])                    // mede apenas o que nao foi marcado como estimado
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

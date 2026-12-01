
   ///   ///  /////////  /////////  /////////  ////////
   ///   ///  ///           ///     ///   ///  ///   ///
   ///   ///  //////        ///     ///   ///  ////////
    /// ///   ///           ///     ///   ///  ///   ///
      ///     /////////     ///     /////////  ///   ///


// vetor.h | Criacao dos vetores de teste (aleatorio, crescente, decrescente).

#ifndef VETOR_H
#define VETOR_H

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Maior vetor aceito em 1 milhão de elementos
#define TAMANHO_MAXIMO 1000000

// Os tres tipos de vetor
typedef enum { ALEATORIO = 1, CRESCENTE = 2, DECRESCENTE = 3 } TipoVetor;

// Nome tipo
static const char *nome_tipo(TipoVetor t) {
    return t == ALEATORIO ? "aleatorio" : (t == CRESCENTE ? "crescente" : "decrescente");
}

// Aloca dinamicamente um vetor de n inteiros; finaliza o programa se faltar memoria
static int *criar_vetor(int n) {
    int *v = (int *)malloc((size_t)n * sizeof(int));
    if (v == NULL) {
        fprintf(stderr, "Erro: memoria insuficiente para %d elementos.\n", n);
        exit(1);
    }
    return v;
}

// rand() pode devolver so 15 bits.
// Duas chamadas para obter numeros maiores(valores de 0 a 999999).
static int numero_aleatorio(void) {
    unsigned int alto = (unsigned int)rand(), baixo = (unsigned int)rand();
    return (int)(((alto << 15) ^ baixo) % 1000000u);
}

// Preenche o vetor de acordo com o tipo escolhido
static void preencher(int *v, int n, TipoVetor tipo) {
    for (int i = 0; i < n; i++) {
        if (tipo == ALEATORIO)        v[i] = numero_aleatorio();
        else if (tipo == CRESCENTE)   v[i] = i;        // 0, 1, 2, ...
        else                          v[i] = n - i;    // n, n-1, ..., 1
    }
}

// Copia origem -> destino: usa para restaurar o vetor a partir do backup
static void copiar(int *destino, const int *origem, int n) {
    memcpy(destino, origem, (size_t)n * sizeof(int));
}

// Confere se o vetor ficou em ordem crescente
static int esta_ordenado(const int *v, int n) {
    for (int i = 1; i < n; i++)
        if (v[i - 1] > v[i]) return 0;
    return 1;
}

#endif

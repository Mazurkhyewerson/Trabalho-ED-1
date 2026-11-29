/*
 * sort.h - Biblioteca de ordenação: todos os algoritmos ficam neste mesmo arquivo.
 * Todas as funções ordenam em ordem CRESCENTE, diretamente no vetor recebido (in-place).
 */
#ifndef SORT_H
#define SORT_H

/* Troca o conteúdo de duas posições (auxiliar de selection e bubble) */
static void trocar(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

/* SELECTION SORT
 * A cada passo procura o MENOR elemento do trecho ainda desordenado e o coloca na
 * posição i. Faz sempre ~n²/2 comparações, qualquer que seja a ordem inicial, e no
 * máximo n-1 trocas. Complexidade: O(n²) no melhor, médio e pior caso. */
static void selection_sort(int *v, int n) {
    for (int i = 0; i < n - 1; i++) {
        int menor = i;                          /* posição do menor valor visto até agora */
        for (int j = i + 1; j < n; j++)
            if (v[j] < v[menor]) menor = j;
        if (menor != i) trocar(&v[i], &v[menor]);
    }
}

/* INSERTION SORT
 * Mantém a parte da esquerda ordenada e "insere" cada novo elemento (a chave) na
 * posição certa, deslocando os maiores para a direita. É adaptativo: se o vetor já
 * está ordenado, cada chave é comparada uma só vez. Melhor caso O(n); médio e pior O(n²). */
static void insertion_sort(int *v, int n) {
    for (int i = 1; i < n; i++) {
        int chave = v[i];                       /* elemento que vai ser inserido */
        int j = i - 1;
        while (j >= 0 && v[j] > chave) {        /* desloca os maiores uma casa à direita */
            v[j + 1] = v[j];
            j--;
        }
        v[j + 1] = chave;                       /* posição correta encontrada */
    }
}

/* BUBBLE SORT (com parada antecipada)
 * Percorre o vetor trocando vizinhos fora de ordem; a cada passada o maior elemento
 * "sobe" para o fim. Se uma passada inteira não troca nada, o vetor já está ordenado
 * e paramos. Melhor caso O(n) (vetor crescente); médio e pior caso O(n²). */
static void bubble_sort(int *v, int n) {
    for (int i = 0; i < n - 1; i++) {
        int trocou = 0;
        for (int j = 0; j < n - 1 - i; j++) {   /* os últimos i já estão no lugar */
            if (v[j] > v[j + 1]) {
                trocar(&v[j], &v[j + 1]);
                trocou = 1;
            }
        }
        if (!trocou) break;                     /* nenhuma troca: já ordenado */
    }
}

/* Tabela de algoritmos: permite percorrer os três com um simples laço for */
typedef void (*FuncaoOrdenacao)(int *, int);
typedef struct {
    const char *nome;
    FuncaoOrdenacao funcao;
} Algoritmo;

#define NUM_ALGORITMOS 3
static const Algoritmo ALGORITMOS[NUM_ALGORITMOS] = {
    { "selection sort", selection_sort },
    { "insertion sort", insertion_sort },
    { "bubble sort",    bubble_sort    }
};

#endif

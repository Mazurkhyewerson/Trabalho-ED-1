
   /////////  /////////  ////////   /////////
   ///        ///   ///  ///   ///     ///
   /////////  ///   ///  ////////      ///
         ///  ///   ///  ///   ///     ///
   /////////  /////////  ///   ///     ///


 // sort.h - todos os algoritmos ficam nesse arquivo.
 // Todas as funções ordenam em ordem crescente.

#ifndef SORT_H
#define SORT_H

// Troca o conteudo de duas posições (auxiliar de selection e bubble)
static void trocar(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}

/* SELECTION SORT
   Vai juntando o que sobrou ainda desorganizado, acha o menor valor e joga ele na
   posicao certa. Não importa se o vetor ja veio meio pronto ou todo
   bagunçado: ele sempre faz cerca de n²/2 comparações, mas troca pouca coisa.
    No fim das contas, é sempre O(n²) em qualquer cenario. */
static void selection_sort(int *v, int n) {
    for (int i = 0; i < n - 1; i++) {
        int menor = i;                          // posição do menor valor visto até agora
        for (int j = i + 1; j < n; j++)
            if (v[j] < v[menor]) menor = j;
        if (menor != i) trocar(&v[i], &v[menor]);
    }
}

/* INSERTION SORT
   Mantem a parte da esquerda ordenada e vai adicionando cada novo elemento na
   posicao certa, jogando os maiores para a direita. Se o vetor ja
   esta ordenado, cada chave e comparada uma so vez. */
static void insertion_sort(int *v, int n) {
    for (int i = 1; i < n; i++) {
        int chave = v[i];                       // elemento que vai ser adicionado
        int j = i - 1;
        while (j >= 0 && v[j] > chave) {        // desloca os maiores uma casa a direita
            v[j + 1] = v[j];
            j--;
        }
        v[j + 1] = chave;                       // posicao correta encontrada
    }
}

/* BUBBLE SORT (parada antecipada): vai comparando um do lado do outro e
   trocando quem ta fora de ordem, fazendo o maior numero subir pro fim a
   cada rodada. Se passar uma vez inteira sem trocar ninguem, ja ta tudo certo
   e ele para logo. Se ja vier em ordem, vai rapido (melhor caso O(n)), mas
   baguncado ou ao contrario demora bem mais (medio e pior caso O(n²)). */
static void bubble_sort(int *v, int n) {
    for (int i = 0; i < n - 1; i++) {
        int trocou = 0;
        for (int j = 0; j < n - 1 - i; j++) {   // os ultimos i ja estao no lugar
            if (v[j] > v[j + 1]) {
                trocar(&v[j], &v[j + 1]);
                trocou = 1;
            }
        }
        if (!trocou) break;                     // ja ordenado
    }
}

// Tabela de algoritmos: permite percorrer os tres com um laço for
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

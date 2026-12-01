
                                                    ///     ///   ////////   ///   ///    ///  
                                                   ////   ////   ///  ///   ///   ////   ///
                                                  /// /// ///   ////////   ///   /// // ///
                                                 ///     ///   ///  ///   ///   ///   ////

                                               ///     ///   ////////   ///   ///    ///  
                                              ////   ////   ///  ///   ///   ////   ///
                                             /// /// ///   ////////   ///   /// // ///
                                            ///     ///   ///  ///   ///   ///   ////

                                          ///     ///   ////////   ///   ///    ///  
                                         ////   ////   ///  ///   ///   ////   ///
                                        /// /// ///   ////////   ///   /// // ///
                                       ///     ///   ///  ///   ///   ///   ////


/*
  main.c - Comparando na pratica: selection sort, insertion sort e bubble sort.

    Como compilar:
        gcc main.c -o ordenacao
 
    Como usar:
        ./ordenacao
        Abre o menu para testar com calma.

    ./ordenacao aleatorio 10000
      Roda um teste direto. Troque por "aleatorio", "crescente" ou "decrescente"
      e ajuste o tamanho do vetor como quiser.

    ./ordenacao --benchmark [max(1.000.000)] [arquivo] [--completo]
      Roda os testes até (1.000.000) e salva tudo
      em "resultados.json".
*/
#include "tempo.h"          // deve vir primeiro (define _POSIX_C_SOURCE)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "benchmark.h"

// Le um inteiro do teclado; encerra se a entrada acabar
static int ler_inteiro(const char *mensagem) {
    int x;
    printf("%s", mensagem);
    if (scanf("%d", &x) != 1) exit(0);
    return x;
}

// Menu interativo: o usuário escolhe o tipo do vetor e o tamanho
static void menu(void) {
    int opcao;
    do {
        printf("\n=== Ordenacao: selection / insertion / bubble ===\n");
        printf("1) Vetor aleatorio\n2) Vetor crescente\n3) Vetor decrescente\n");
        printf("4) Benchmark completo (grava resultados.json)\n0) Sair\n");
        opcao = ler_inteiro("Opcao: ");

        if (opcao >= 1 && opcao <= 3) {
            int n = ler_inteiro("Tamanho do vetor (de 1 ate 1000000): ");
            executar_teste((TipoVetor)opcao, n);    // a funcao confere o limite de tamanho
        } else if (opcao == 4) {
            executar_benchmark(ler_inteiro("Tamanho maximo (ate 1000000): "), "resultados.json", 0);
        }
    } while (opcao != 0);
}

// Converte o texto aleatorio/crescente/decrescente no tipo (0 = invalido)
static int tipo_do_texto(const char *s) {
    for (int t = ALEATORIO; t <= DECRESCENTE; t++)
        if (strcmp(s, nome_tipo((TipoVetor)t)) == 0) return t;
    return 0;
}

int main(int argc, char **argv) {
    srand((unsigned int)time(NULL));            // vetor diferente a cada execução

    if (argc >= 2 && strcmp(argv[1], "--benchmark") == 0) {
        int maximo = TAMANHO_MAXIMO, completo = 0;
        const char *arquivo = "resultados.json";
        for (int i = 2; i < argc; i++) {           // opcoes em qualquer ordem
            if (strcmp(argv[i], "--completo") == 0) completo = 1;
            else if (atoi(argv[i]) > 0) maximo = atoi(argv[i]);
            else arquivo = argv[i];
        }
        executar_benchmark(maximo, arquivo, completo);
    } else if (argc == 3 && tipo_do_texto(argv[1])) {
        executar_teste((TipoVetor)tipo_do_texto(argv[1]), atoi(argv[2]));
    } else {
        menu();
    }
    return 0;
}

# Trabalho de Estrutura de Dados I

Trabalho da matéria de Estrutura de Dados I, professor Luiz Guilherme Godoy.

Grupo: Lucas Medeiros, Mazurkhyewerson Figueira da Silva e Uanderson Junior.

## O que é o trabalho

A gente fez um programa em C que ordena vetores de números usando três algoritmos e mede quanto tempo cada um demora. Depois fizemos um site pra mostrar o código, o relatório com os gráficos e uma animação de como o código vira um programa.

Os vetores testados têm 100, 1.000, 10.000, 100.000 e 1.000.000 de elementos, e podem ser de três tipos: aleatório, crescente (já ordenado) ou decrescente (de trás pra frente).

## Os algoritmos

- **Selection sort:** procura o menor elemento do pedaço que ainda não foi ordenado e coloca ele na posição certa. Faz sempre a mesma quantidade de comparações, não importa como o vetor está. É O(n²) em todos os casos.
- **Insertion sort:** deixa a parte da esquerda ordenada e vai pegando cada elemento novo e inserindo no lugar certo, empurrando os maiores pra direita. Se o vetor já está ordenado ele é bem rápido, O(n). No caso médio e no pior é O(n²).
- **Bubble sort:** passa pelo vetor trocando os vizinhos que estão fora de ordem, e a cada passada o maior vai pro final. Colocamos uma parada antecipada: se uma passada inteira não troca nada, ele para. Por isso no vetor crescente é O(n). No caso médio e no pior é O(n²).

## O que tem em cada pasta e arquivo

### frontend/codigo (o código em C)

- `main.c`: o programa principal. Tem o menu e também aceita comandos pelo terminal.
- `sort.h`: os três algoritmos de ordenação, todos juntos nesse arquivo.
- `vetor.h`: funções pra criar o vetor, preencher (aleatório, crescente ou decrescente), copiar e conferir se ficou ordenado.
- `tempo.h`: função que mede o tempo em milissegundos. Funciona no Windows e no Linux.
- `benchmark.h`: faz os testes. Tem o teste único (do menu) e o benchmark completo, que testa tudo e salva no `resultados.json`.

### frontend (o site)

- `index.html`: a página do site.
- `css/style.css`: o estilo da página.
- `js/`: os scripts do site, separados em model, view e controller (MVC). O model carrega os dados, as views desenham a tela (relatório, cronômetro e animação da compilação) e o controller liga os cliques com o resto.
- `data/resultados.json`: os tempos que o benchmark mediu. Os gráficos do relatório são feitos com ele.
- `data/compilacao.json`: os textos das etapas do gcc que aparecem na animação.

### backend e server (o servidor Node)

- `server/server.js`: liga o servidor, mostra o site e libera as rotas da API.
- `backend/routes/api.js`: define as rotas da API. Tem um limite de requisições por IP pra ninguém abusar.
- `backend/services/compiler.js`: manda o código C pro site Godbolt compilar e devolve cada etapa.
- `backend/services/pokemon.js`: sorteia um Pokémon na PokéAPI pra aparecer na tela.
- `backend/services/youtube.js`: pega a lista de vídeos da música de fundo do site.

### Outros arquivos

- `.github/workflows/deploy.yml`: publica a pasta `frontend` no GitHub Pages quando damos push na branch `main`. Nesse modo o servidor Node não roda, só a parte do site.
- `.env.example`: exemplo das configurações do servidor (porta, volume da música, etc). Nenhuma é obrigatória.
- `package.json`: lista as dependências do Node (express e dotenv).

## Como rodar o código em C

Precisa ter o gcc instalado.

```
cd frontend/codigo
gcc main.c -o ordenacao
./ordenacao
```

Sem nada depois, abre o menu, onde você escolhe o tipo e o tamanho do vetor. No Windows o executável é `ordenacao.exe`.

Também dá pra usar assim:

```
./ordenacao aleatorio 10000
```

Isso testa direto um vetor aleatório de 10.000 elementos e mostra o tempo dos três algoritmos. Também aceita `crescente` e `decrescente`.

Pra rodar todos os testes:

```
./ordenacao --benchmark
```

Isso gera o `resultados.json`. Cada teste pequeno é repetido várias vezes pra tirar a média (10 vezes até 1.000 elementos, 3 vezes até 10.000 e 1 vez acima disso).

Com 1.000.000 de elementos os algoritmos O(n²) demoram horas, então por padrão o programa só estima o tempo (10 vezes mais elementos dá uns 100 vezes mais tempo). Os estimados aparecem com `"estimado": true` no JSON. Pra medir tudo de verdade use:

```
./ordenacao --benchmark --completo
```

## Como rodar o site

Precisa ter o Node 18 ou mais novo.

```
npm install
npm start
```

Depois abrir http://localhost:3000 no navegador.

## Aviso

O arquivo `gitignore` está sem o ponto na frente, então o Git não usa ele. Precisa renomear pra `.gitignore`, senão o `.env`, o `node_modules` e o `.exe` vão pro GitHub.

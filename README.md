# MoviesChannel

**[English](#english) · [Português](#português)**

![MoviesChannel – popular movies list](docs/screenshots/landing_page.png)

| Movie details · Detalhes do filme | Collection · Coleção |
| --- | --- |
| ![Movie details dialog](docs/screenshots/details_modal.png) | ![Collection page](docs/screenshots/my_collection_page.png) |

---

## English

MoviesChannel is a movie catalog app built as a study and portfolio project. It uses [The Movie Database (TMDB)](https://www.themoviedb.org/) API to:

- browse popular movies with pagination;
- search the catalog (minimum 3 characters);
- open movie details (budget, revenue, rating, spoken languages) and submit a guest rating;
- select several movies at once and add them to personal collections;
- create collections and remove movies from them. Collections are saved in the browser (localStorage).

The repository holds the same idea built with two frameworks. Each folder is a standalone project with its own dependencies:

| Folder | Stack | Status | Docs |
| --- | --- | --- | --- |
| [angular/](angular/) | Angular 20, signals, NgRx, SSR | Complete | [angular/README.md](angular/README.md) |
| [react/](react/) | React 19, TypeScript, Vite | In progress | [react/README.md](react/README.md) |

### Getting started

Requirements: Node.js LTS, npm and a free TMDB account.

1. Create an API key at [TMDB → Settings → API](https://www.themoviedb.org/settings/api). Use the **API Key (v3 auth)**.
2. Set up the Angular app:

   ```bash
   cd angular
   cp src/app/environments/environments.example.ts src/app/environments/environments.ts
   # put your key in API_KEY inside environments.ts
   npm install
   npm start
   ```

3. Open http://localhost:4200.

`environments.ts` is git-ignored, so your key is never committed. Note that in a frontend app the key still reaches the browser, so it is not a real secret.

### Repository layout

```
.
├── angular/            # Angular implementation
├── react/              # React implementation (in progress)
├── docs/screenshots/   # images used in this README
├── .gitignore          # rules shared by both projects
└── README.md
```

---

## Português

O MoviesChannel é um catálogo de filmes feito como projeto de estudo e portfólio. Ele usa a API do [The Movie Database (TMDB)](https://www.themoviedb.org/) para:

- navegar pelos filmes populares, com paginação;
- buscar no catálogo (mínimo de 3 caracteres);
- abrir os detalhes de um filme (orçamento, bilheteria, nota, idiomas) e enviar uma avaliação como convidado;
- selecionar vários filmes de uma vez e adicioná-los a coleções pessoais;
- criar coleções e remover filmes delas. As coleções ficam salvas no navegador (localStorage).

O repositório traz a mesma ideia feita com dois frameworks. Cada pasta é um projeto independente, com suas próprias dependências:

| Pasta | Stack | Status | Docs |
| --- | --- | --- | --- |
| [angular/](angular/) | Angular 20, signals, NgRx, SSR | Completo | [angular/README.md](angular/README.md) |
| [react/](react/) | React 19, TypeScript, Vite | Em andamento | [react/README.md](react/README.md) |

### Como rodar

Requisitos: Node.js LTS, npm e uma conta gratuita no TMDB.

1. Gere uma chave em [TMDB → Settings → API](https://www.themoviedb.org/settings/api). Use a **API Key (v3 auth)**.
2. Configure o app Angular:

   ```bash
   cd angular
   cp src/app/environments/environments.example.ts src/app/environments/environments.ts
   # coloque sua chave em API_KEY dentro de environments.ts
   npm install
   npm start
   ```

3. Abra http://localhost:4200.

O `environments.ts` está no `.gitignore`, então sua chave nunca é commitada. Lembre que, num app frontend, a chave chega ao navegador do mesmo jeito; ela não é um segredo de verdade.

### Estrutura do repositório

```
.
├── angular/            # implementação em Angular
├── react/              # implementação em React (em andamento)
├── docs/screenshots/   # imagens usadas neste README
├── .gitignore          # regras compartilhadas pelos dois projetos
└── README.md
```

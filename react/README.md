# MoviesChannel — React

**[English](#english) · [Português](#português)**

React implementation of MoviesChannel. See the [root README](../README.md) for an overview and the [Angular README](../angular/README.md) for the version it is based on.
Implementação em React do MoviesChannel. Veja o [README principal](../README.md) para a visão geral e o [README do Angular](../angular/README.md) para a versão em que ela se baseia.

![Movies list](../docs/screenshots/react/landing_page.png)

| Movie details · Detalhes do filme | Collection · Coleção |
| --- | --- |
| ![Movie details dialog](../docs/screenshots/react/details_modal.png) | ![Collection page](../docs/screenshots/react/my_collection_page.png) |

---

## English

### Setup

Requirements: Node.js 22.22.2 or newer, npm and a TMDB **API Key (v3 auth)** from [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).

```bash
cp .env.example .env   # then put your key in TMDB_API_KEY
npm install
npm run dev            # http://localhost:5173
npm run build          # production build in build/
npm start              # serves the production build on http://localhost:3000
npm test               # unit and component tests (Vitest)
npm run typecheck
npm run lint
```

`.env` is git-ignored. Only `.env.example` is committed.

### Stack

- React 19 with the React Compiler, TypeScript in strict mode, Vite
- React Router in framework mode: nested routes, loaders, code splitting per route, server-side rendering
- Redux Toolkit for app state and RTK Query for API data
- React Hook Form and Zod for the collection form
- CSS Modules with native CSS nesting
- Vitest, Testing Library, MSW and axe-core

### Project structure

```
app/
├── root.tsx            # HTML document, store provider, error page
├── routes.ts           # route table
├── routes/             # thin route files: loaders, page titles, composition
│   └── api/            #   server endpoints that call TMDB
├── features/           # one folder per feature: components, slices, hooks, tests
│   ├── movies/         #   list, search, pagination, selection
│   ├── movie-details/  #   details dialog, guest rating
│   └── collections/    #   collections, creation form, "Add to collection"
├── layout/             # header, footer, focus handling
├── shared/             # dialog, buttons, types, formatters
├── store/              # store setup, typed hooks, RTK Query API
└── server/             # TMDB client and guest session (never sent to the browser)
test/                   # test setup and sample data
```

### How data flows

```
first visit    loader (server) ──▶ TMDB ──▶ seeds the store ──▶ HTML with movies ──▶ hydration
later on       component / clientLoader ──▶ RTK Query cache ──(miss)──▶ /api/movies ──▶ TMDB
collections    component ──dispatch──▶ slice ──▶ listener middleware ──▶ localStorage
```

- **The TMDB key stays on the server.** The browser only calls this app's own `/api` routes. Files ending in `.server.ts` cannot be imported by browser code: the build fails.
- **No duplicated request on the first visit.** The server loader's response goes into the RTK Query cache on both sides, so the browser does not fetch it again.
- **One store per request on the server**, so visitors never share state. The browser keeps a single store.
- **Collections load after hydration**, because the server cannot read localStorage. A `hydrated` flag avoids showing "No collections yet." too early.

### From Angular to React

| Angular version | React version |
| --- | --- |
| Router, resolvers, `@angular/ssr` | React Router: `loader` / `clientLoader` |
| NgRx `createReducer`, Entity | `createSlice`, `createEntityAdapter` |
| `loadMovies` effect and `cache` in the store | RTK Query |
| Effect that saves to localStorage | `createListenerMiddleware` |
| Signals, `computed` | `useState` and plain variables (memoized by the React Compiler) |
| Reactive forms, `Validators` | React Hook Form with a Zod schema |
| Component-scoped SCSS | CSS Modules |
| Karma + Jasmine | Vitest + Testing Library + MSW |

### What behaves differently

Rebuilding the app was a chance to fix problems found in the Angular version, which was left as it is:

- Search keeps spaces and accents.
- API errors are shown, with a "Try again" button. One movie that fails does not empty its collection.
- Pagination stops at page 500, the TMDB limit.
- Ratings go from 0.5 to 10, because TMDB rejects 0, and the thank-you message appears only after the rating is saved.
- The guest session is an `httpOnly` cookie instead of a localStorage entry.
- Dialogs use the native `<dialog>`: the focus stays inside and returns to where it was.
- Closing a movie opened from a direct link goes to the page behind it, instead of leaving the site.
- Collections can be deleted, and changes made in another tab are picked up.
- Each page has its own title, and some colors are darker to meet the WCAG AA contrast.

### Is Redux necessary here?

Not really. RTK Query already covers the API data, and the rest of the state (search, selection, collections) is small enough for React Context or a lighter library. I kept Redux Toolkit on purpose, so that this version can be compared with the NgRx one, concept by concept.

### Routes

| Path | Page |
| --- | --- |
| `/` | Popular movies and search |
| `/:movieId` | Movie details over the list |
| `/collections` | Collections hub |
| `/collections/create` | Create a collection |
| `/collections/:collectionId` | Collection details |
| `/collections/:collectionId/:movieId` | Movie details inside a collection |

---

## Português

### Como rodar

Requisitos: Node.js 22.22.2 ou mais novo, npm e uma **API Key (v3 auth)** do TMDB, gerada em [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).

```bash
cp .env.example .env   # depois coloque sua chave em TMDB_API_KEY
npm install
npm run dev            # http://localhost:5173
npm run build          # build de produção em build/
npm start              # serve o build de produção em http://localhost:3000
npm test               # testes unitários e de componentes (Vitest)
npm run typecheck
npm run lint
```

O `.env` está no `.gitignore`. Só o `.env.example` é commitado.

### Stack

- React 19 com o React Compiler, TypeScript em modo estrito, Vite
- React Router em modo framework: rotas aninhadas, loaders, divisão de código por rota, renderização no servidor
- Redux Toolkit para o estado do app e RTK Query para os dados da API
- React Hook Form e Zod no formulário de coleção
- CSS Modules com aninhamento nativo do CSS
- Vitest, Testing Library, MSW e axe-core

### Estrutura do projeto

```
app/
├── root.tsx            # documento HTML, provider do store, página de erro
├── routes.ts           # tabela de rotas
├── routes/             # rotas finas: loaders, títulos das páginas, composição
│   └── api/            #   endpoints do servidor que chamam o TMDB
├── features/           # uma pasta por funcionalidade: componentes, slices, hooks, testes
│   ├── movies/         #   lista, busca, paginação, seleção
│   ├── movie-details/  #   modal de detalhes, avaliação de convidado
│   └── collections/    #   coleções, formulário de criação, "Add to collection"
├── layout/             # header, footer, controle de foco
├── shared/             # modal, botões, tipos, formatadores
├── store/              # criação do store, hooks tipados, API do RTK Query
└── server/             # cliente do TMDB e sessão de convidado (nunca vão para o navegador)
test/                   # configuração e dados de exemplo dos testes
```

### Fluxo de dados

```
1ª visita      loader (servidor) ──▶ TMDB ──▶ preenche o store ──▶ HTML com filmes ──▶ hidratação
depois         componente / clientLoader ──▶ cache do RTK Query ──(sem cache)──▶ /api/movies ──▶ TMDB
coleções       componente ──dispatch──▶ slice ──▶ listener middleware ──▶ localStorage
```

- **A chave do TMDB fica no servidor.** O navegador só chama as rotas `/api` do próprio app. Arquivos terminados em `.server.ts` não podem ser importados por código do navegador: o build falha.
- **Sem requisição repetida na primeira visita.** A resposta do loader entra no cache do RTK Query dos dois lados, então o navegador não busca de novo.
- **Um store por requisição no servidor**, para que visitantes nunca compartilhem estado. O navegador mantém um único store.
- **As coleções carregam depois da hidratação**, porque o servidor não lê o localStorage. Uma flag `hydrated` evita mostrar "No collections yet." antes da hora.

### Do Angular para o React

| Versão Angular | Versão React |
| --- | --- |
| Router, resolvers, `@angular/ssr` | React Router: `loader` / `clientLoader` |
| NgRx `createReducer`, Entity | `createSlice`, `createEntityAdapter` |
| Effect `loadMovies` e `cache` no store | RTK Query |
| Effect que salva no localStorage | `createListenerMiddleware` |
| Signals, `computed` | `useState` e variáveis comuns (memoizadas pelo React Compiler) |
| Reactive forms, `Validators` | React Hook Form com um schema do Zod |
| SCSS com escopo de componente | CSS Modules |
| Karma + Jasmine | Vitest + Testing Library + MSW |

### O que se comporta diferente

Refazer o app foi a chance de corrigir problemas encontrados na versão Angular, que ficou como estava:

- A busca preserva espaços e acentos.
- Erros da API aparecem na tela, com o botão "Try again". Um filme que falha não esvazia a coleção.
- A paginação para na página 500, limite do TMDB.
- As notas vão de 0,5 a 10, porque o TMDB recusa 0, e o agradecimento só aparece depois que a nota é salva.
- A sessão de convidado é um cookie `httpOnly`, em vez de um item no localStorage.
- Os modais usam o `<dialog>` nativo: o foco fica dentro e volta para onde estava.
- Fechar um filme aberto por link direto leva à página de trás, em vez de sair do site.
- Dá para apagar coleções, e mudanças feitas em outra aba são percebidas.
- Cada página tem seu próprio título, e algumas cores são mais escuras para atender ao contraste WCAG AA.

### O Redux é necessário aqui?

Na verdade, não. O RTK Query já cuida dos dados da API, e o resto do estado (busca, seleção, coleções) é pequeno o bastante para React Context ou uma biblioteca mais leve. Mantive o Redux Toolkit de propósito, para que esta versão possa ser comparada com a do NgRx, conceito por conceito.

### Rotas

| Caminho | Página |
| --- | --- |
| `/` | Filmes populares e busca |
| `/:movieId` | Detalhes do filme sobre a lista |
| `/collections` | Página de coleções |
| `/collections/create` | Criar coleção |
| `/collections/:collectionId` | Detalhes da coleção |
| `/collections/:collectionId/:movieId` | Detalhes do filme dentro de uma coleção |

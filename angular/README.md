# MoviesChannel — Angular

**[English](#english) · [Português](#português)**

Angular implementation of MoviesChannel. See the [root README](../README.md) for an overview and screenshots.
Implementação em Angular do MoviesChannel. Veja o [README principal](../README.md) para a visão geral e as screenshots.

---

## English

### Setup

Requirements: Node.js LTS, npm and a TMDB **API Key (v3 auth)** from [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).

```bash
cp src/app/environments/environments.example.ts src/app/environments/environments.ts
# put your key in API_KEY
npm install
npm start        # http://localhost:4200
npm run build    # production + SSR build in dist/movies-channel/
npm test         # unit tests (Karma + Jasmine)
```

`environments.ts` is git-ignored. Only `environments.example.ts` is committed.

### Stack

- Angular 20: standalone components, zoneless change detection, `OnPush` everywhere
- Signals for UI state, `input()` / `output()`, native control flow (`@if`, `@for`)
- NgRx 20: Store, Effects, Entity, Store DevTools
- Server-side rendering with `@angular/ssr` and Express
- Lazy-loaded routes, reactive forms, accessibility in mind (WCAG AA)

### Project structure

```
src/app/
├── core/layout/            # header and footer
├── environments/           # API URL and key (environments.ts is git-ignored)
├── modules/                # one folder per feature, all lazy-loaded
│   ├── movies-list/        #   list, search, pagination, selection + resolver
│   │   └── movie-card/
│   ├── movie-details/      #   details dialog, guest rating + resolver
│   └── user-collections/   #   collections hub
│       ├── create-collection/
│       └── collection-details/
├── shared/
│   ├── models/             # TMDB and app interfaces
│   └── services/           # HTTP access to TMDB (MoviesService, UserService)
└── store/                  # NgRx
    ├── movies/             #   actions, reducer (createFeature), effects, query helpers
    └── collections/        #   actions, reducer (EntityAdapter), effects, factory
```

### How data flows

```
component ──dispatch(action)──▶ reducer (updates state)
                                   │
                                   ▼
                               effect (side effects: HTTP, localStorage)
                                   │
                                   ▼
                    dispatch(success / cache hit) ──▶ reducer
component ◀──store.selectSignal(selector)── state
```

- **Movies** (`store/movies`)
  - The `loadMovies` effect decides where the data comes from. If the query (filter + page) is already in the store's `cache`, it dispatches `[Movies Cache] Hit`. Otherwise it calls TMDB and dispatches `[Movies API] Load Success`.
  - Search waits 300 ms after typing, and filters shorter than 3 characters fall back to the popular list.
  - The cache lives only in memory, so a page reload starts empty.
- **Collections** (`store/collections`)
  - Stored with `@ngrx/entity`.
  - One effect loads them from localStorage on startup, and another saves them after every change.
- **Resolver**: `moviesListResolver` only dispatches `opened` and holds navigation until `loading` is false. Fetching stays in the effect, and components only read from the store.
- **Out of the store**: movie details and the guest session use services and a resolver directly. Dialog state stays in local signals.

### About NgRx in this project

NgRx is **not necessary** here. The app is small, the state is simple, and Angular signals plus a couple of services handled everything before. That was the first version of this project.

I added NgRx on purpose, to **show how it is used**: actions, reducers with `createFeature`, selectors, functional effects, `@ngrx/entity`, an in-store cache, a resolver that waits for the store, and unit tests for reducers and selectors. In a real project of this size, I would keep signals and services, and reach for NgRx when shared state, team size or debugging needs (DevTools, time travel) justify the extra code.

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

Requisitos: Node.js LTS, npm e uma **API Key (v3 auth)** do TMDB, gerada em [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).

```bash
cp src/app/environments/environments.example.ts src/app/environments/environments.ts
# coloque sua chave em API_KEY
npm install
npm start        # http://localhost:4200
npm run build    # build de produção + SSR em dist/movies-channel/
npm test         # testes unitários (Karma + Jasmine)
```

O `environments.ts` está no `.gitignore`. Só o `environments.example.ts` é commitado.

### Stack

- Angular 20: componentes standalone, change detection zoneless, `OnPush` em todos os componentes
- Signals para estado de tela, `input()` / `output()`, control flow nativo (`@if`, `@for`)
- NgRx 20: Store, Effects, Entity, Store DevTools
- Renderização no servidor com `@angular/ssr` e Express
- Rotas com lazy loading, formulários reativos e foco em acessibilidade (WCAG AA)

### Estrutura do projeto

```
src/app/
├── core/layout/            # header e footer
├── environments/           # URL e chave da API (environments.ts fica fora do git)
├── modules/                # uma pasta por funcionalidade, todas com lazy loading
│   ├── movies-list/        #   lista, busca, paginação, seleção + resolver
│   │   └── movie-card/
│   ├── movie-details/      #   modal de detalhes, avaliação + resolver
│   └── user-collections/   #   página de coleções
│       ├── create-collection/
│       └── collection-details/
├── shared/
│   ├── models/             # interfaces do TMDB e do app
│   └── services/           # acesso HTTP ao TMDB (MoviesService, UserService)
└── store/                  # NgRx
    ├── movies/             #   actions, reducer (createFeature), effects, regras de consulta
    └── collections/        #   actions, reducer (EntityAdapter), effects, factory
```

### Fluxo de dados

```
componente ──dispatch(action)──▶ reducer (atualiza o estado)
                                    │
                                    ▼
                                effect (efeitos colaterais: HTTP, localStorage)
                                    │
                                    ▼
                     dispatch(sucesso / cache hit) ──▶ reducer
componente ◀──store.selectSignal(selector)── estado
```

- **Filmes** (`store/movies`)
  - O effect `loadMovies` decide de onde vêm os dados. Se a consulta (filtro + página) já está no `cache` do store, ele dispara `[Movies Cache] Hit`. Se não está, chama o TMDB e dispara `[Movies API] Load Success`.
  - A busca espera 300 ms depois da digitação, e filtros com menos de 3 caracteres voltam para a lista de populares.
  - O cache fica só em memória, então recarregar a página começa do zero.
- **Coleções** (`store/collections`)
  - Guardadas com `@ngrx/entity`.
  - Um effect carrega as coleções do localStorage ao iniciar, e outro salva depois de cada alteração.
- **Resolver**: o `moviesListResolver` só dispara `opened` e segura a navegação até o `loading` ficar falso. Quem busca continua sendo o effect, e os componentes só leem do store.
- **Fora do store**: os detalhes do filme e a sessão de convidado usam services e resolver diretamente. O estado do modal fica em signals locais.

### Sobre o NgRx neste projeto

O NgRx **não era necessário** aqui. O app é pequeno, o estado é simples, e signals com alguns services davam conta de tudo. Essa foi a primeira versão do projeto.

Adicionei o NgRx de propósito, para **demonstrar o uso**: actions, reducers com `createFeature`, selectors, effects funcionais, `@ngrx/entity`, cache dentro do store, um resolver que espera o store e testes unitários de reducers e selectors. Num projeto real deste tamanho, eu manteria signals e services, e usaria NgRx quando estado compartilhado, tamanho do time ou necessidade de debug (DevTools, time travel) justificassem o código a mais.

### Rotas

| Caminho | Página |
| --- | --- |
| `/` | Filmes populares e busca |
| `/:movieId` | Detalhes do filme sobre a lista |
| `/collections` | Página de coleções |
| `/collections/create` | Criar coleção |
| `/collections/:collectionId` | Detalhes da coleção |
| `/collections/:collectionId/:movieId` | Detalhes do filme dentro de uma coleção |

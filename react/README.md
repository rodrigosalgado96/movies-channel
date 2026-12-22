# MoviesChannel — React

React implementation of MoviesChannel. See the [root README](../README.md) for an overview of the repository and the [Angular README](../angular/README.md) for the full feature list this version follows.

## Technical Setup

- Requirements
  - Node.js LTS
  - npm (comes with Node.js)
  - Internet access for The Movie Database (TMDB) API
- Install
  - From the `react/` folder:

    ```bash
    npm install
    ```

- Start the app (development)

    ```bash
    npm run dev
    ```

  - Open http://localhost:5173/
- Build (production)

    ```bash
    npm run build
    ```

  - Output artifacts are generated in `dist/`
- Preview the production build

    ```bash
    npm run preview
    ```

- Lint

    ```bash
    npm run lint
    ```

## Tech highlights

- React 19 with TypeScript
- Vite with `@vitejs/plugin-react`
- React Compiler enabled (via `babel-plugin-react-compiler`)
- ESLint with `typescript-eslint`, `react-hooks` and `react-refresh` rules

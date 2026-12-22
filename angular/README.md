# MoviesChannel — Angular

Angular implementation of MoviesChannel. See the [root README](../README.md) for an overview of the repository.

## 1) Technical Setup

- Requirements
  - Node.js LTS (v18+ recommended)
  - npm (comes with Node.js)
  - Angular CLI v20
  - Internet access for The Movie Database (TMDB) API
- Environment
  - API base URL and key are defined in [environments.ts](src/app/environments/environments.ts).
  - You can replace the default API_KEY with your own TMDB key if needed.
- Install
  - From the `angular/` folder:

    ```bash
    npm install
    ```

- Start the app (development)
  - Run:

    ```bash
    npm start
    ```

  - Open http://localhost:4200/
- Build (production)
  - Run:

    ```bash
    npm run build
    ```

  - Output artifacts are generated in `dist/movies-channel/`
- Test (unit)
  - Run:

    ```bash
    npm test
    ```

- Tech highlights
  - Angular v20 with standalone components and lazy-loaded routes
  - Signals for local state and derived state, with effects for data fetching
  - Accessibility-first templates (AXE/WCAG AA mindful)
  - Resolver-based initial data load and local storage caching for popular movies

## 2) About the App

- Overview
  - MoviesChannel lets you browse popular movies, search the catalog, view details, and manage personal collections stored in your browser.
- Features
  - Popular list with pagination
  - Search with alphanumeric-only input and minimum 3 characters
  - Movie details page with poster, metadata, and guest rating submission
  - User collections: create, view, remove movies
  - Multi-select from the list to add several movies to a collection via a dialog
  - Always-visible selection checkboxes; actions appear only when at least one item is selected
- Navigation
  - Root list: `/`
  - Collections hub: `/collections`
  - Create collection: `/collections/create`
  - Collection details: `/collections/:collectionId`
  - Details inside a collection: `/collections/:collectionId/:movieId`
  - Details from the root list: `/:movieId`
- Design principles
  - Small, focused components with OnPush change detection
  - Signals for state, computed for derived data, and effects for fetch/update lifecycles
  - Lazy loading for feature routes to keep initial bundle small
  - Accessible controls, semantic markup, and screen-reader friendly labels

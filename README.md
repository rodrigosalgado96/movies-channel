# MoviesChannel

MoviesChannel lets you browse popular movies, search the catalog, view details, and manage personal collections stored in your browser. Data comes from [The Movie Database (TMDB)](https://www.themoviedb.org/) API.

This repository holds the same app built with two different frameworks, each one a standalone project with its own dependencies:

| Folder | Stack | Dev server | Docs |
| --- | --- | --- | --- |
| [angular/](angular/) | Angular 20, signals, standalone components | `npm start` → http://localhost:4200 | [angular/README.md](angular/README.md) |
| [react/](react/) | React 19, TypeScript, Vite | `npm run dev` → http://localhost:5173 | [react/README.md](react/README.md) |

## Getting started

Requirements: Node.js LTS and npm. Install and run each project from its own folder:

```bash
cd angular   # or: cd react
npm install
npm start    # React: npm run dev
```

## Repository layout

```
.
├── angular/     # Angular implementation
├── react/       # React implementation
├── .gitignore   # rules shared by both projects
└── README.md
```

Each project also has its own `.gitignore` with framework-specific rules.

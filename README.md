# Jinadasa Hotel POS: frontend

React app for the Jinadasa Hotel point-of-sale system: orders and bills, customers, menu and recipes, stock, and reports. The Spring Boot backend is a separate project in `../jinadasa_pos/`, and its README explains the database, production installation and backups.

## Development

You need Node.js 22 or later. Start the backend first, then:

```bash
npm install
npm run dev
```

Open http://localhost:5173 and sign in with the owner account from the backend's `local.properties`.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Tests |
| `npm run lint` | Code checks |
| `npm run build` | Production build in `dist` |

For production, the backend's `scripts/build-production.ps1` builds this app and packs it into one file.

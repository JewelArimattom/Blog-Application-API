# Blog Application API

Simple REST API for a blog (posts, comments, JWT auth).

This repository contains the Express server, Mongoose models, routes, and tests.

For full usage, environment variables, examples, and troubleshooting, see `Documentation.md` in this repository.

Quick start (PowerShell):

1. Install dependencies

```powershell
npm install
```

2. Create a `.env` file with at least the following values:

```
MONGODB=<your MongoDB connection string>
JWT_SECRET=<a strong secret>
PORT=3000
```

3. Run the server in development

```powershell
npm run dev
```

4. Run tests (uses an in-memory MongoDB)

```powershell
npm test
```

API docs and OpenAPI spec

- Swagger UI is available at `http://localhost:3000/docs` when the server is running.
- See `openapi.yml` for the OpenAPI specification.

Contributing

- Make changes on a feature branch and open a PR against `main`.
- Keep commits focused and use descriptive messages.

License

MIT

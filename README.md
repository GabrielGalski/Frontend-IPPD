## Project setup

```bash
npm ci
```

## Compile and run the project

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod

# Docker (API at http://localhost:3000; JSON in a persistent volume)
docker compose up --build -d

# Restart the container, preserving the data
docker compose restart api

# Stop the containers, preserving the volume
docker compose down
```

## Run tests

```bash
# Unit tests
npm test -- --runInBand

# End-to-end test
npm run test:e2e -- --runInBand

# Lint
npm run lint
```

## Frontend

Interface web simples localizada em `frontend/`, implementada em **HTML, CSS e JavaScript puro (Vanilla JS)** sem frameworks ou etapa de build, integrada aos dois módulos REST do backend (`/tasks` e `/projects`).

### Estrutura

```text
frontend/
├── index.html
└── assets/
    ├── css/
    │   └── style.css
    └── js/
        ├── api.js       # Requisições HTTP com fetch(), tratamento de erros e 204 No Content
        ├── tasks.js     # Interface e operações REST do módulo /tasks
        ├── projects.js  # Interface e operações REST do módulo /projects
        └── app.js       # Navegação por abas, atalhos de modal e inicialização
```

### Como foi feito

- **Backend (CORS):** habilitado `app.enableCors()` em `src/configure-app.ts` para permitir chamadas do navegador a partir de outra origem (como Live Server ou abertura direta do `index.html`).
- **Comunicação REST (`api.js`):** centraliza as chamadas `fetch()` com `async/await` para `http://localhost:3000`, tratando respostas vazias (`204 No Content` no `DELETE`) e exibindo mensagens de erro de validação retornadas pelo NestJS.
- **Módulo de Tarefas (`tasks.js`):** permite listar (`GET /tasks`), consultar por ID (`GET /tasks/:id`), cadastrar (`POST /tasks`), editar dados em modal e alterar status entre `PENDENTE`, `PROCESSANDO` e `CONCLUIDA` (`PATCH /tasks/:id`), além de excluir (`DELETE /tasks/:id`).
- **Módulo de Projetos (`projects.js`):** permite listar (`GET /projects`), consultar por ID (`GET /projects/:id`), cadastrar (`POST /projects`), editar em modal e ativar/desativar (`PATCH /projects/:id`), além de excluir (`DELETE /projects/:id`).
- **Interface (`index.html`, `style.css`, `app.js`):** página única com abas para alternar entre **Tarefas** e **Projetos**, manipulação direta do DOM e modais de edição.

### Como abrir

Com o backend em execução em `http://localhost:3000`:

- Abra `frontend/index.html` diretamente no navegador (duplo clique), ou
- Use a extensão **Live Server** no VS Code em `frontend/index.html`, ou
- Sirva a pasta localmente com `python -m http.server 5500 --directory frontend` e acesse `http://127.0.0.1:5500`.

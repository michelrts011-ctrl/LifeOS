# Arquitetura atual

## Aplicação

A interface é uma aplicação de página única construída com Vite e JavaScript nativo.

- `index.html`: ponto de entrada HTML.
- `src/main.js`: autenticação, estado da interface, consultas e operações CRUD.
- `src/styles.css`: apresentação visual e responsividade.
- `vite.config.js`: define o caminho público da aplicação no build do GitHub Pages.

## Banco de dados

O Supabase fornece autenticação e PostgreSQL. As migrações ficam em `supabase/migrations/`.

As tabelas principais são profiles, projects, tasks, notes, habits e habit_logs. As tabelas privadas devem permanecer protegidas por RLS, com políticas que limitem cada registro ao usuário autenticado.

## Ambientes

- Desenvolvimento local: `http://localhost:5173/`, com variáveis em `.env.local`.
- GitHub Pages: `https://michelrts011-ctrl.github.io/LifeOS/`, com variáveis configuradas como Actions Variables.

Somente a chave publishable pode ser incluída no bundle do navegador. Nunca utilizar service_role ou secret key no frontend.

## Limitações conhecidas

A primeira versão ainda não implementa edição/exclusão de projetos, notas e hábitos, nem gravação de conclusões em habit_logs. O fluxo de autenticação e o CRUD devem ser testados no endereço publicado antes de considerar a aplicação pronta para uso.

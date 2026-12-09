# LifeOS

**LifeOS** é um workspace pessoal para organizar tarefas, projetos, anotações e hábitos. O projeto está em desenvolvimento.

## Estrutura do repositório

```text
LifeOS/
├── .github/
│   └── workflows/
│       ├── ci.yml              # valida instalação e build
│       └── deploy-pages.yml    # publica no GitHub Pages
├── docs/                       # documentação do projeto
├── src/
│   ├── main.js                 # aplicação e interface
│   └── styles.css              # estilos
├── supabase/
│   └── migrations/             # histórico versionado do banco
├── .env.example                # modelo de configuração local, sem segredos
├── .gitignore
├── index.html
├── package.json
└── vite.config.js              # caminho base do GitHub Pages
```

## Tecnologias

- Vite + JavaScript (ES modules)
- Supabase Auth + PostgreSQL + Row Level Security
- CSS responsivo

## Executar localmente

Requer Node.js 20.19+ ou 22.12+.

1. Instale as dependências com `npm install`.
2. Copie `.env.example` para `.env.local`.
3. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Execute `npm run dev`.
5. Valide a versão de produção com `npm run build`.

Nunca publique `.env.local`, senhas, tokens ou chaves secret/service_role. A chave publishable é própria para uso no navegador, desde que as políticas RLS estejam corretamente configuradas.

## Publicação no GitHub Pages

O projeto usa o workflow `.github/workflows/deploy-pages.yml`.

1. No GitHub, abra **Settings → Pages**.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Em **Settings → Secrets and variables → Actions → Variables**, crie:
   - `VITE_SUPABASE_URL`: URL do projeto Supabase.
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: chave publishable do projeto.
4. Faça um push na branch `main` ou execute o workflow manualmente em **Actions → Deploy LifeOS to GitHub Pages → Run workflow**.

O endereço esperado é:
`https://michelrts011-ctrl.github.io/LifeOS/`

### URLs de autenticação no Supabase

Em **Authentication → URL Configuration**, configure o endereço publicado como Site URL e adicione aos Redirect URLs:

```text
https://michelrts011-ctrl.github.io/LifeOS/
https://michelrts011-ctrl.github.io/LifeOS/**
http://localhost:5173/**
```

A confirmação de e-mail deve redirecionar para o caminho do projeto, não para a raiz do domínio.

## Fluxo de desenvolvimento

- `ci.yml` valida o build em pushes e pull requests.
- `deploy-pages.yml` gera e publica o diretório `dist/`.
- Migrações SQL ficam versionadas em `supabase/migrations/`.
- Alterações de schema devem ser registradas em uma migration; não guardar credenciais no repositório.

## Funcionalidades atuais

- Login e cadastro por e-mail e senha.\n- Criação automática de perfil após cadastro.
- Painel com indicadores.
- Tarefas: criação, conclusão, filtros e exclusão.
- Projetos, anotações e hábitos: cadastro e consulta.

## Próximas entregas

Edição e exclusão dos demais registros, acompanhamento de conclusão de hábitos, calendário, finanças, laboratório de automação, notificações e melhorias de acessibilidade.

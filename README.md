# LifeOS

Sistema pessoal para centralizar tarefas, projetos, anotações e hábitos.

## Stack
- Vite + JavaScript (ES modules)
- Supabase Auth + PostgreSQL + Row Level Security
- CSS responsivo, sem framework visual adicional

## Primeira versão
- Autenticação por e-mail e senha
- Painel com indicadores de tarefas, projetos e hábitos
- Tarefas: criação, conclusão, filtros e exclusão
- Projetos: cadastro e acompanhamento básico
- Anotações: criação e consulta
- Hábitos: cadastro e consulta

## Executar localmente
Requer Node.js 20.19+ ou 22.12+.

1. Execute `npm install`.
2. Copie `.env.example` para `.env.local`.
3. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Execute `npm run dev`.
5. Para gerar a versão de produção, execute `npm run build`.

## Segurança
- Use somente a chave publishable no frontend.
- Nunca coloque `service_role`, secret keys ou senhas no código.
- As tabelas do usuário usam Row Level Security.
- Configure as URLs de redirecionamento de autenticação no painel Supabase para desenvolvimento e produção.

## Deploy
Netlify ou Vercel:
- Build command: `npm run build`
- Publish directory: `dist`
- Configure as duas variáveis de ambiente no painel da hospedagem.

## Próximas etapas
Calendário, finanças, laboratório de automação, notificações e sincronização avançada serão implementados em etapas próprias.
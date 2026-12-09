import { createClient } from '@supabase/supabase-js';
import './styles.css';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
let supabase = null;
let supabaseInitError = '';

if (SUPABASE_URL && SUPABASE_KEY) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  } catch (error) {
    supabaseInitError = 'Não foi possível inicializar a conexão com o Supabase.';
    console.error('Falha ao inicializar Supabase:', error);
  }
}

const state = { user: null, tasks: [], projects: [], notes: [], habits: [], section: 'overview', filter: 'all', loadError: '' };
const $ = (selector, root = document) => root.querySelector(selector);
const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dateLabel = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

function icon(name) {
  const paths = {
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    check:'<path d="m5 12 4 4L19 6"/>', folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    note:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    habit:'<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="4"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8L6.3 12l1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8H14l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1-.1 1.9Z"/>',
    plus:'<path d="M12 5v14M5 12h14"/>', search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    arrow:'<path d="M5 12h14m-7-7 7 7-7 7"/>', menu:'<path d="M4 6h16M4 12h16M4 18h16"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.grid}</svg>`;
}

function renderAuth() {
  $('#app').innerHTML = `
    <main class="auth-screen">
      <section class="auth-card">
        <div class="brand-mark">L</div>
        <p class="eyebrow">SEU SISTEMA PESSOAL</p>
        <h1>Mais clareza.<br><span>Mais controle.</span></h1>
        <p class="muted">Entre no LifeOS e organize o que importa em um só lugar.</p>
        ${!supabase ? '<div class="notice">' + escapeHTML(supabaseInitError || 'Configure as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY para conectar o banco.') + '</div>' : ''}
        <form id="auth-form" class="stack">
          <label>E-mail<input name="email" type="email" placeholder="voce@email.com" required autocomplete="email"></label>
          <label>Senha<input name="password" type="password" placeholder="Mínimo de 6 caracteres" required minlength="6" autocomplete="current-password"></label>
          <button class="primary-btn" type="submit" ${!supabase ? 'disabled' : ''}>Entrar <span>→</span></button>
        </form>
        <button class="text-btn" id="signup" ${!supabase ? 'disabled' : ''}>Ainda não tem conta? Criar cadastro</button>
        <p class="form-message" id="auth-message" role="status"></p>
      </section>
      <div class="auth-decoration"><div class="orb orb-one"></div><div class="orb orb-two"></div><span>PLAN · BUILD · LIVE</span></div>
    </main>`;
  $('#auth-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = $('#auth-message');
    message.textContent = 'Conectando…';
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: data.get('email'), password: data.get('password') });
      message.textContent = error ? error.message : 'Login realizado.';
    } catch (error) {
      message.textContent = 'Não foi possível conectar ao serviço de autenticação. Tente novamente.';
      console.error('Falha no login:', error);
    }
  });
  $('#signup')?.addEventListener('click', async () => {
    const form = new FormData($('#auth-form'));
    const email = form.get('email'), password = form.get('password');
    if (!email || !password) { $('#auth-message').textContent = 'Preencha e-mail e senha para criar sua conta.'; return; }
    try {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.href.split('#')[0] } });
      $('#auth-message').textContent = error ? error.message : 'Cadastro iniciado. Confira seu e-mail para confirmar a conta.';
    } catch (error) {
      $('#auth-message').textContent = 'Não foi possível iniciar o cadastro. Verifique sua conexão e tente novamente.';
      console.error('Falha no cadastro:', error);
    }
  });
}

const navItems = [
  ['overview','Visão geral','grid'], ['tasks','Tarefas','check'], ['projects','Projetos','folder'],
  ['notes','Anotações','note'], ['habits','Hábitos','habit']
];

function shell() {
  const firstName = state.user?.email?.split('@')[0] || 'usuário';
  $('#app').innerHTML = `
    <div class="app-shell">
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="#"><span class="brand-mark small">L</span><span>Life<span class="brand-light">OS</span></span></a>
        <div class="workspace-label">WORKSPACE</div>
        <nav class="nav-list">${navItems.map(([id,label,ico]) => `<button class="nav-item ${state.section===id?'active':''}" data-section="${id}">${icon(ico)}<span>${label}</span>${id==='tasks'?'<span class="nav-count">'+state.tasks.filter(t=>t.status!=='done').length+'</span>':''}</button>`).join('')}</nav>
        <div class="sidebar-bottom">
          <button class="nav-item" data-section="settings">${icon('settings')}<span>Configurações</span></button>
          <div class="profile"><div class="avatar">${escapeHTML(firstName.slice(0,1).toUpperCase())}</div><div class="profile-info"><strong>${escapeHTML(firstName)}</strong><small>${escapeHTML(state.user?.email || '')}</small></div><button id="logout" class="logout" title="Sair">↗</button></div>
        </div>
      </aside>
      <main class="main-area">
        <header class="topbar"><button class="mobile-menu" id="mobile-menu">${icon('menu')}</button><div class="breadcrumb">Workspace <span>/</span> <strong>${navItems.find(n=>n[0]===state.section)?.[1] || 'Configurações'}</strong></div><div class="top-actions"><span class="today-label">${dateLabel}</span><div class="avatar top-avatar">${escapeHTML(firstName.slice(0,1).toUpperCase())}</div></div></header>
        <div class="page-content" id="page-content"></div>
      </main>
    </div>`;
  $('#logout').addEventListener('click', async () => { await supabase.auth.signOut(); });
  $('#mobile-menu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  document.querySelectorAll('[data-section]').forEach(button => button.addEventListener('click', () => { state.section = button.dataset.section; shell(); }));
  renderSection();
}

function pageHeading(kicker,title,description,action='') {
  return `<div class="page-heading"><div><p class="eyebrow">${kicker}</p><h1>${title}</h1><p class="muted">${description}</p></div>${action}</div>`;
}
function taskRows(tasks) {
  if (!tasks.length) return '<div class="empty-state"><div class="empty-icon">✓</div><strong>Nenhuma tarefa por aqui</strong><p>Adicione uma tarefa para começar a organizar seu dia.</p></div>';
  return tasks.map(task => `<div class="task-row"><button class="task-check ${task.status==='done'?'checked':''}" data-complete="${task.id}" aria-label="Concluir tarefa">${task.status==='done'?'✓':''}</button><div class="task-copy"><strong class="${task.status==='done'?'completed':''}">${escapeHTML(task.title)}</strong><small>${escapeHTML(task.description || 'Sem descrição')}</small></div><span class="priority priority-${task.priority}">${({low:'Baixa',medium:'Média',high:'Alta',urgent:'Urgente'})[task.priority]}</span><button class="icon-btn delete-btn" data-delete-task="${task.id}" title="Excluir">×</button></div>`).join('');
}
function renderOverview() {
  const pending = state.tasks.filter(t=>t.status!=='done');
  const done = state.tasks.filter(t=>t.status==='done');
  const progress = state.tasks.length ? Math.round(done.length/state.tasks.length*100) : 0;
  const greeting = 'Bom dia, ' + escapeHTML(state.user.email.split('@')[0]) + '.';
  return `
    ${pageHeading('HOJE · FOCO NO QUE IMPORTA',greeting,'Um passo de cada vez. Veja o que está acontecendo no seu workspace.', '<button class="primary-btn compact" data-open-create="task">'+icon('plus')+' Nova tarefa</button>')}
    <section class="welcome-panel"><div><p class="eyebrow">SEU ESPAÇO, SUAS REGRAS</p><h2>Transforme planos<br>em <span>progresso real.</span></h2><p>Organize suas prioridades e mantenha o ritmo.</p></div><div class="welcome-art"><div class="art-ring"></div><div class="art-core">L.</div><span class="art-tag">LIFE / 01</span></div></section>
    <div class="stats-grid">
      <article class="stat-card"><span>Tarefas em aberto</span><strong>${pending.length.toString().padStart(2,'0')}</strong><small>O que ainda precisa da sua atenção</small><div class="stat-icon blue">${icon('check')}</div></article>
      <article class="stat-card"><span>Concluídas</span><strong>${done.length.toString().padStart(2,'0')}</strong><small>Pequenas vitórias acumuladas</small><div class="stat-icon green">✓</div></article>
      <article class="stat-card"><span>Projetos ativos</span><strong>${state.projects.filter(p=>p.status==='active').length.toString().padStart(2,'0')}</strong><small>Frentes em andamento</small><div class="stat-icon purple">${icon('folder')}</div></article>
      <article class="stat-card"><span>Hábitos ativos</span><strong>${state.habits.filter(h=>h.is_active).length.toString().padStart(2,'0')}</strong><small>Consistência gera resultado</small><div class="stat-icon orange">${icon('habit')}</div></article>
    </div>
    <div class="content-grid"><section class="panel tasks-panel"><div class="panel-heading"><div><h3>Suas tarefas</h3><p>Prioridades para acompanhar</p></div><button class="link-btn" data-section="tasks">Ver todas →</button></div>${taskRows(state.tasks.slice(0,5))}</section><section class="panel progress-panel"><div class="panel-heading"><div><h3>Seu progresso</h3><p>Visão geral das tarefas</p></div></div><div class="progress-circle" style="--progress:${progress*3.6}deg"><div><strong>${progress}%</strong><small>concluído</small></div></div><div class="progress-legend"><span><i class="dot dot-blue"></i> Concluídas <b>${done.length}</b></span><span><i class="dot dot-muted"></i> Em aberto <b>${pending.length}</b></span></div></section></div>`;
}
function renderTasks() {
  const filtered = state.filter==='all' ? state.tasks : state.tasks.filter(t=>t.status===state.filter);
  return `${pageHeading('ORGANIZAÇÃO','Tarefas','Tire as ideias da cabeça e coloque em movimento.', '<button class="primary-btn compact" data-open-create="task">'+icon('plus')+' Nova tarefa</button>')}
  <section class="panel"><div class="filter-bar">${[['all','Todas'],['todo','A fazer'],['in_progress','Em andamento'],['done','Concluídas']].map(([id,label])=>`<button class="filter-chip ${state.filter===id?'selected':''}" data-filter="${id}">${label}</button>`).join('')}</div>${taskRows(filtered)}</section>`;
}
function renderProjects() {
  return `${pageHeading('PLANEJAMENTO','Projetos','Acompanhe suas iniciativas do início à conclusão.', '<button class="primary-btn compact" data-open-create="project">'+icon('plus')+' Novo projeto</button>')}
  <div class="project-grid">${state.projects.length ? state.projects.map(p=>`<article class="panel project-card"><div class="project-top"><span class="project-dot" style="background:${escapeHTML(p.color||'#6b8cff')}"></span><span class="status-tag">${p.status==='active'?'Ativo':p.status==='paused'?'Pausado':'Concluído'}</span></div><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description||'Sem descrição')}</p><small>Criado em ${new Date(p.created_at).toLocaleDateString('pt-BR')}</small></article>`).join('') : '<div class="panel empty-state"><strong>Seu próximo grande projeto começa aqui.</strong><p>Crie um projeto para organizar tarefas relacionadas.</p></div>'}</div>`;
}
function renderNotes() {
  return `${pageHeading('IDEIAS E REGISTROS','Anotações','Guarde referências, pensamentos e aprendizados.', '<button class="primary-btn compact" data-open-create="note">'+icon('plus')+' Nova anotação</button>')}
  <div class="notes-grid">${state.notes.length ? state.notes.map(n=>`<article class="panel note-card"><div class="note-meta">${escapeHTML(n.category||'GERAL')} ${n.is_pinned?'· FIXADA':''}</div><h3>${escapeHTML(n.title)}</h3><p>${escapeHTML(n.content).slice(0,240)}</p><small>${new Date(n.updated_at).toLocaleDateString('pt-BR')}</small></article>`).join('') : '<div class="panel empty-state"><strong>Um lugar para suas ideias.</strong><p>Crie sua primeira anotação.</p></div>'}</div>`;
}
function renderHabits() {
  return `${pageHeading('CONSTÂNCIA','Hábitos','Pequenas ações repetidas constroem grandes resultados.', '<button class="primary-btn compact" data-open-create="habit">'+icon('plus')+' Novo hábito</button>')}
  <section class="panel habit-list">${state.habits.length ? state.habits.map(h=>`<div class="habit-row"><div class="habit-symbol">${icon('habit')}</div><div class="habit-copy"><strong>${escapeHTML(h.name)}</strong><small>${escapeHTML(h.description|| (h.frequency==='daily'?'Todos os dias':'Toda semana'))}</small></div><span class="status-tag">${h.is_active?'Ativo':'Pausado'}</span></div>`).join('') : '<div class="empty-state"><strong>Construa sua rotina.</strong><p>Cadastre hábitos que deseja acompanhar.</p></div>'}</section>`;
}
function renderSection() {
  const content = $('#page-content');
  if (!content) return;
  const renderers = {overview:renderOverview,tasks:renderTasks,projects:renderProjects,notes:renderNotes,habits:renderHabits,settings:()=>pageHeading('PREFERÊNCIAS','Configurações','Gerencie sua conta e as preferências do LifeOS.')+'<section class="panel settings-card"><h3>Conta</h3><p class="muted">'+escapeHTML(state.user.email)+'</p><p class="muted">Seus dados são privados e protegidos pelas políticas de acesso do banco.</p></section>'};
  content.innerHTML = (state.loadError ? '<div class="notice" role="alert">' + escapeHTML(state.loadError) + '</div>' : '') + (renderers[state.section] || renderOverview)();
  content.querySelectorAll('[data-section]').forEach(button=>button.addEventListener('click',()=>{state.section=button.dataset.section;shell();}));
  content.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{state.filter=button.dataset.filter;renderSection();}));
  content.querySelectorAll('[data-complete]').forEach(button=>button.addEventListener('click',()=>toggleTask(button.dataset.complete)));
  content.querySelectorAll('[data-delete-task]').forEach(button=>button.addEventListener('click',()=>deleteTask(button.dataset.deleteTask)));
  content.querySelectorAll('[data-open-create]').forEach(button=>button.addEventListener('click',()=>openCreate(button.dataset.openCreate)));
}

async function loadData(expectedUserId = state.user?.id) {
  if (!expectedUserId || state.user?.id !== expectedUserId) return;

  state.loadError = '';
  const tables = ['tasks','projects','notes','habits'];
  const results = await Promise.all(
    tables.map(table => supabase.from(table).select('*').order('created_at', { ascending: false }))
  );

  // Uma sessão pode mudar enquanto as consultas estão em andamento.
  // Nunca aplique respostas da conta anterior à interface da conta atual.
  if (state.user?.id !== expectedUserId) return;

  const failedTables = [];
  for (let i = 0; i < tables.length; i++) {
    if (results[i].error) {
      console.error('Erro ao carregar', tables[i], results[i].error);
      state[tables[i]] = [];
      failedTables.push(tables[i]);
    } else {
      state[tables[i]] = results[i].data || [];
    }
  }
  if (failedTables.length) {
    state.loadError = 'Alguns dados não puderam ser carregados (' + failedTables.join(', ') + '). Verifique a conexão com o Supabase e as permissões da sua conta.';
  }

  shell();
}
async function toggleTask(id) {
  const task = state.tasks.find(item=>item.id===id); if(!task) return;
  const status = task.status==='done'?'todo':'done';
  const {error}=await supabase.from('tasks').update({status}).eq('id',id);
  if(error) return alert(error.message);
  task.status=status; shell();
}
async function deleteTask(id) {
  if(!confirm('Excluir esta tarefa?')) return;
  const {error}=await supabase.from('tasks').delete().eq('id',id);
  if(error) return alert(error.message);
  state.tasks=state.tasks.filter(t=>t.id!==id); shell();
}
function openCreate(type) {
  const configs = {
    task:{title:'Nova tarefa',fields:'<label>Título<input name="title" maxlength="200" required placeholder="O que precisa ser feito?"></label><label>Descrição<textarea name="description" rows="3" placeholder="Detalhes (opcional)"></textarea></label><label>Prioridade<select name="priority"><option value="low">Baixa</option><option value="medium" selected>Média</option><option value="high">Alta</option><option value="urgent">Urgente</option></select></label>'},
    project:{title:'Novo projeto',fields:'<label>Nome<input name="name" maxlength="120" required placeholder="Nome do projeto"></label><label>Descrição<textarea name="description" rows="3"></textarea></label><label>Cor<input name="color" type="color" value="#6b8cff"></label>'},
    note:{title:'Nova anotação',fields:'<label>Título<input name="title" maxlength="200" required placeholder="Título"></label><label>Categoria<input name="category" placeholder="Ex.: Estudos, Ideias, Trabalho"></label><label>Conteúdo<textarea name="content" rows="5" placeholder="Escreva aqui…"></textarea></label>'},
    habit:{title:'Novo hábito',fields:'<label>Nome<input name="name" maxlength="120" required placeholder="Ex.: Ler 20 minutos"></label><label>Descrição<input name="description" placeholder="Opcional"></label><label>Frequência<select name="frequency"><option value="daily">Diária</option><option value="weekly">Semanal</option></select></label>'}
  };
  const config=configs[type]; if(!config) return;
  const modal=document.createElement('div'); modal.className='modal-backdrop';
  modal.innerHTML=`<form class="modal-card" id="create-form"><div class="modal-heading"><div><p class="eyebrow">LIFEOS / NOVO REGISTRO</p><h2>${config.title}</h2></div><button type="button" class="icon-btn" id="close-modal">×</button></div><div class="stack">${config.fields}</div><div class="modal-actions"><button type="button" class="secondary-btn" id="cancel-modal">Cancelar</button><button class="primary-btn" type="submit">Salvar</button></div><p class="form-message" id="create-message"></p></form>`;
  document.body.append(modal);
  const close=()=>modal.remove();
  $('#close-modal',modal).addEventListener('click',close); $('#cancel-modal',modal).addEventListener('click',close);
  modal.addEventListener('click',e=>{if(e.target===modal)close();});
  $('#create-form',modal).addEventListener('submit',async event=>{
    event.preventDefault(); const data=Object.fromEntries(new FormData(event.currentTarget));
    const payload={...data,user_id:state.user.id};
    if(type==='task') payload.position=state.tasks.length;
    const {data:created,error}=await supabase.from(type==='task'?'tasks':type==='project'?'projects':type==='note'?'notes':'habits').insert(payload).select().single();
    if(error){$('#create-message',modal).textContent=error.message;return;}
    const key=type==='task'?'tasks':type==='project'?'projects':type==='note'?'notes':'habits';
    state[key].unshift(created); close(); shell();
  });
  $('input,textarea',modal)?.focus();
}

function start() {
  if (!supabase) {
    renderAuth();
    return;
  }

  let initialized = false;
  let currentUserId = null;

  // Renderiza a tela imediatamente. A interface não depende do primeiro
  // evento assíncrono de restauração da sessão para deixar de ficar branca.
  renderAuth();

  try {
    supabase.auth.onAuthStateChange((_event, session) => {
      try {
        const nextUser = session?.user || null;
        const nextUserId = nextUser?.id || null;
        if (initialized && nextUserId === currentUserId) return;
        initialized = true;
        currentUserId = nextUserId;
        state.user = nextUser;

        state.tasks = [];
        state.projects = [];
        state.notes = [];
        state.habits = [];

        if (nextUser) {
          shell();
          // Executa após o callback de auth terminar. Evita chamadas assíncronas
          // reentrantes no ciclo interno de onAuthStateChange do supabase-js.
          window.setTimeout(() => {
            loadData(nextUserId).catch(error => {
              console.error('Falha ao carregar os dados:', error);
              if (state.user?.id !== nextUserId) return;
              state.loadError = 'Não foi possível carregar seus dados. Verifique se o projeto Supabase está ativo e tente novamente.';
              shell();
            });
          }, 0);
        } else {
          renderAuth();
        }
      } catch (error) {
        console.error('Falha ao atualizar a sessão:', error);
        state.user = null;
        renderAuth();
        const message = $('#auth-message');
        if (message) message.textContent = 'Ocorreu um erro ao abrir sua sessão. Atualize a página e tente novamente.';
      }
    });
  } catch (error) {
    console.error('Falha ao iniciar autenticação:', error);
    renderAuth();
    const message = $('#auth-message');
    if (message) message.textContent = 'Não foi possível iniciar o login. Verifique a conexão e atualize a página.';
  }
}

try {
  start();
} catch (error) {
  console.error('Erro fatal ao iniciar o LifeOS:', error);
  const app = document.querySelector('#app');
  if (app) {
    app.innerHTML = '<main class="auth-screen"><section class="auth-card"><div class="brand-mark">L</div><p class="eyebrow">LIFEOS</p><h1>Não foi possível abrir o LifeOS.</h1><p class="muted">Atualize a página. Se o problema continuar, envie esta mensagem ao suporte.</p></section></main>';
  }
}

// Sinaliza que o módulo foi executado e a interface inicial foi montada.
window.__LIFEOS_BOOTED__ = true;
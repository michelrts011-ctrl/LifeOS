import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const migrationDir = new URL('../supabase/migrations/', import.meta.url);
const sourceDir = new URL('../src/', import.meta.url);

async function migration(name) {
  return readFile(new URL(name, migrationDir), 'utf8');
}

test('o histórico do banco contém as cinco migrations em ordem', async () => {
  const files = (await readdir(migrationDir)).filter(file => file.endsWith('.sql')).sort();
  assert.deepEqual(files, [
    '20261202124703_lifeos_core_schema.sql',
    '20261202124719_lifeos_tenant_integrity.sql',
    '20261202134154_harden_updated_at_function_search_path.sql',
    '20261202134534_optimize_rls_and_fk_indexes.sql',
    '20261209134021_create_profile_on_signup.sql',
  ]);
});

test('a migration base cria as seis tabelas com RLS', async () => {
  const sql = await migration('20261202124703_lifeos_core_schema.sql');
  for (const table of ['profiles', 'projects', 'tasks', 'notes', 'habits', 'habit_logs']) {
    assert.match(sql, new RegExp('create table public\\.' + table + '\\b', 'i'));
    assert.match(sql, new RegExp('alter table public\\.' + table + ' enable row level security', 'i'));
  }
  assert.doesNotMatch(sql, /\b(drop table|truncate)\b/i);
});

test('a integridade entre usuários usa chaves estrangeiras compostas', async () => {
  const sql = await migration('20261202124719_lifeos_tenant_integrity.sql');
  assert.match(sql, /foreign key \(project_id, user_id\)/i);
  assert.match(sql, /references public\.projects \(id, user_id\)/i);
  assert.match(sql, /foreign key \(habit_id, user_id\)/i);
  assert.match(sql, /references public\.habits \(id, user_id\)/i);
});

test('a função de updated_at fixa o search_path', async () => {
  const sql = await migration('20261202134154_harden_updated_at_function_search_path.sql');
  assert.match(sql, /set search_path = ''/i);
  assert.match(sql, /pg_catalog\.now\(\)/i);
});

test('a migração final restringe acesso anon e otimiza políticas', async () => {
  const sql = await migration('20261202134534_optimize_rls_and_fk_indexes.sql');
  assert.match(sql, /for all to authenticated/i);
  assert.match(sql, /revoke all on table[\s\S]*from anon/i);
  assert.match(sql, /grant select, insert, update, delete[\s\S]*to authenticated/i);
});

test('o frontend descarta respostas carregadas para uma sessão anterior', async () => {
  const source = await readFile(new URL('main.js', sourceDir), 'utf8');
  assert.match(source, /async function loadData\(expectedUserId/);
  assert.match(source, /state\.user\?\.id !== expectedUserId/);
  assert.match(source, /window\.setTimeout\(\(\) => \{[\s\S]*loadData\(nextUserId\)\.catch/);
});


test('a tela de autenticação aparece antes da restauração assíncrona da sessão', async () => {
  const source = await readFile(new URL('main.js', sourceDir), 'utf8');
  assert.match(source, /renderAuth\(\);[\s\S]*supabase\.auth\.onAuthStateChange/);
  assert.match(source, /window\.__LIFEOS_BOOTED__ = true/);
});


test('o HTML captura erros de carregamento de recursos e evita inicialização infinita', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /addEventListener\('error',[\s\S]*, true\)/);
  assert.match(html, /__LIFEOS_BOOTED__/);
  assert.match(html, /30000/);
  assert.doesNotMatch(html, /id="lifeos-entry"/);
});

test('falhas ao carregar dados são apresentadas na interface', async () => {
  const source = await readFile(new URL('main.js', sourceDir), 'utf8');
  assert.match(source, /state\.loadError/);
  assert.match(source, /failedTables/);
});


test('a migration cria perfil automaticamente após cadastro sem expor função privilegiada', async () => {
  const sql = await migration('20261209134021_create_profile_on_signup.sql');
  assert.match(sql, /security definer/i);
  assert.match(sql, /set search_path = ''/i);
  assert.match(sql, /after insert on auth\.users/i);
  assert.match(sql, /insert into public\.profiles/i);
  assert.match(sql, /on conflict \(id\) do nothing/i);
  assert.match(sql, /revoke all on function public\.handle_new_user\(\) from public, anon, authenticated/i);
});


test('o watchdog só acusa falha quando o módulo não sinaliza inicialização', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const source = await readFile(new URL('main.js', sourceDir), 'utf8');
  assert.match(html, /if \(window\.__LIFEOS_BOOTED__\) return/);
  assert.match(source, /window\.__LIFEOS_BOOTED__ = true/);
});

-- Leads do diagnóstico, eventos de navegação, conteúdo do site e administradores.
-- Visitantes não acessam nada direto: toda gravação passa pelo servidor (chave secreta).

create table public.admins (
  user_id uuid primary key references auth.users on delete cascade,
  criado_em timestamptz not null default now()
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  nome text not null,
  email text not null,
  telefone text not null,
  rota text not null check (rota in ('A', 'D')),
  nota int not null,
  motivo text,
  alertas jsonb not null default '[]',
  carta_max numeric,
  respostas jsonb not null,
  origem jsonb not null default '{}',
  status text not null default 'novo' check (status in ('novo', 'em_contato', 'agendado', 'ganho', 'perdido')),
  consentimento_em timestamptz not null
);
create index leads_criado_em on public.leads (criado_em desc);

create table public.eventos (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  visitante_id uuid not null,
  sessao_id uuid not null,
  tipo text not null,
  pagina text not null,
  dados jsonb not null default '{}'
);
create index eventos_tipo_data on public.eventos (tipo, criado_em desc);
create index eventos_sessao on public.eventos (sessao_id);

create table public.conteudo (
  id text primary key,
  rascunho jsonb not null default '{}',
  publicado jsonb,
  atualizado_em timestamptz not null default now()
);

create table public.conteudo_versoes (
  id bigint generated always as identity primary key,
  conteudo_id text not null references public.conteudo on delete cascade,
  dados jsonb not null,
  criado_em timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.leads enable row level security;
alter table public.eventos enable row level security;
alter table public.conteudo enable row level security;
alter table public.conteudo_versoes enable row level security;

revoke all on public.admins, public.leads, public.eventos, public.conteudo, public.conteudo_versoes from anon, authenticated;
grant all on public.admins, public.leads, public.eventos, public.conteudo, public.conteudo_versoes to service_role;
grant select on public.admins, public.leads, public.eventos to authenticated;
grant update (status) on public.leads to authenticated;
grant select, insert, update, delete on public.conteudo, public.conteudo_versoes to authenticated;

create policy admin_ve_o_proprio_registro on public.admins for select to authenticated using (user_id = (select auth.uid()));
create policy admin_le_leads on public.leads for select to authenticated using (public.is_admin());
create policy admin_atualiza_leads on public.leads for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_le_eventos on public.eventos for select to authenticated using (public.is_admin());
create policy admin_conteudo on public.conteudo for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_versoes on public.conteudo_versoes for all to authenticated using (public.is_admin()) with check (public.is_admin());

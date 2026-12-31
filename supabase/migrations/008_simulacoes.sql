-- Toda simulação gerada na landing page, mesmo sem contato. Não guarda dado pessoal:
-- o código vai na mensagem do WhatsApp e, quando há lead, também nas respostas dele.
create table public.simulacoes (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  codigo text not null unique,
  dados jsonb not null,
  origem jsonb not null default '{}'
);
create index simulacoes_criado_em on public.simulacoes (criado_em desc);

-- Como no resto: o visitante não acessa o banco, o servidor grava e o admin lê.
alter table public.simulacoes enable row level security;
revoke all on public.simulacoes from anon, authenticated;
grant all on public.simulacoes to service_role;
grant select on public.simulacoes to authenticated;
create policy admin_le_simulacoes on public.simulacoes for select to authenticated using (public.is_admin());

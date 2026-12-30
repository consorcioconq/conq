-- Cartas contempladas: cadastradas no admin e mostradas na landing page.
create table public.cartas (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  tipo text not null check (tipo in ('imovel', 'carro')),
  codigo text not null default '',
  credito numeric not null check (credito > 0),
  entrada numeric check (entrada >= 0), -- vazio = sob consulta
  parcelas int not null check (parcelas > 0),
  parcela numeric not null check (parcela > 0),
  administradora text not null default '',
  status text not null default 'disponivel' check (status in ('disponivel', 'reservada', 'vendida'))
);
create unique index cartas_codigo on public.cartas (codigo) where codigo <> '';

-- Como no resto: o visitante não acessa o banco direto, quem lê para ele é o servidor.
alter table public.cartas enable row level security;
revoke all on public.cartas from anon, authenticated;
grant all on public.cartas to service_role;
grant select, insert, update, delete on public.cartas to authenticated;
create policy admin_cartas on public.cartas for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Lead de quem pediu uma carta (rota 'C').
alter table public.leads drop constraint leads_rota_check;
alter table public.leads add constraint leads_rota_check check (rota in ('A', 'D', 'S', 'C'));

-- Lead da landing page: fez uma simulação, mas não passou pelo diagnóstico (rota 'S').
alter table public.leads drop constraint leads_rota_check;
alter table public.leads add constraint leads_rota_check check (rota in ('A', 'D', 'S'));

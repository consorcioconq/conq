-- Comparação entre as três páginas que recebem anúncios. Conta pela página por onde a visita começou.
-- Roda com as permissões de quem chama: só admin enxerga dados.
create function public.painel_paginas(dias int) returns jsonb
language sql stable security invoker set search_path = '' as $$
with entrada as (
  select distinct on (sessao_id) sessao_id, pagina from public.eventos
  where tipo = 'pagina' and criado_em >= now() - make_interval(days => dias)
  order by sessao_id, criado_em
),
paginas(pagina) as (values ('/'), ('/lp'), ('/contempladas'))
select jsonb_agg(jsonb_build_object(
  'pagina', p.pagina,
  'visitas', (select count(*) from entrada e where e.pagina = p.pagina),
  'leads', (select count(*) from public.leads l where l.origem->>'entrada' = p.pagina and l.criado_em >= now() - make_interval(days => dias))
)) from paginas p;
$$;
revoke execute on function public.painel_paginas(int) from public, anon;
grant execute on function public.painel_paginas(int) to authenticated, service_role;

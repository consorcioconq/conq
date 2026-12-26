-- Agregações do painel. Rodam com as permissões de quem chama: só admin enxerga dados.

create function public.painel_metricas(dias int) returns jsonb
language sql stable security invoker set search_path = '' as $$
with e as (
  select * from public.eventos where criado_em >= now() - make_interval(days => dias)
),
l as (
  select * from public.leads where criado_em >= now() - make_interval(days => dias)
),
saidas as (
  select sessao_id, pagina,
         max((dados->>'rolagem')::int) rolagem,
         max((dados->>'segundos')::int) segundos,
         (array_agg(dados->>'secao' order by criado_em desc) filter (where dados->>'secao' is not null))[1] secao
  from e where tipo = 'saida' group by sessao_id, pagina
),
entrada as (
  select distinct on (sessao_id) sessao_id,
         coalesce(nullif(dados->>'utm_source', ''), nullif(dados->>'referrer', ''), 'direto') origem,
         dados->>'aparelho' aparelho
  from e where tipo = 'pagina' order by sessao_id, criado_em
)
select jsonb_build_object(
  'visitantes', (select count(distinct visitante_id) from e),
  'sessoes', (select count(distinct sessao_id) from e),
  'paginas_vistas', (select count(*) from e where tipo = 'pagina'),
  'segundos_medios', (select coalesce(round(avg(t)), 0) from (select sum(segundos) t from saidas group by sessao_id) x),
  'leads', (select count(*) from l),
  'qualificados', (select count(*) from l where rota = 'A'),
  'por_dia', (select coalesce(jsonb_agg(x order by x.rotulo), '[]') from (
      select to_char(criado_em at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') rotulo, count(distinct sessao_id) total from e group by 1) x),
  'origens', (select coalesce(jsonb_agg(x), '[]') from (select origem rotulo, count(*) total from entrada group by 1 order by 2 desc limit 10) x),
  'aparelhos', (select coalesce(jsonb_agg(x), '[]') from (select aparelho rotulo, count(*) total from entrada group by 1 order by 2 desc) x),
  'paginas', (select coalesce(jsonb_agg(x), '[]') from (select pagina rotulo, count(*) total from e where tipo = 'pagina' group by 1 order by 2 desc limit 10) x),
  'cliques', (select coalesce(jsonb_agg(x), '[]') from (select dados->>'alvo' rotulo, count(*) total from e where tipo = 'clique' and dados->>'alvo' <> '' group by 1 order by 2 desc limit 15) x),
  'rolagem', (select coalesce(jsonb_agg(x order by x.marca), '[]') from (
      select m marca, m || '% da página' rotulo, count(*) filter (where s.rolagem >= m) total
      from unnest(array[25, 50, 75, 100]) m left join saidas s on s.pagina = '/' group by m) x),
  'secoes', (select coalesce(jsonb_agg(x), '[]') from (select dados->>'secao' rotulo, count(distinct sessao_id) total from e where tipo = 'secao' group by 1) x),
  'abandono', (select coalesce(jsonb_agg(x), '[]') from (select secao rotulo, count(*) total from saidas where pagina = '/' and secao is not null group by 1 order by 2 desc) x),
  'funil', (select coalesce(jsonb_agg(x), '[]') from (select dados->>'etapa' rotulo, count(distinct sessao_id) total from e where tipo = 'quiz' group by 1) x)
)
$$;

create function public.mapa_calor(p_pagina text, p_aparelho text, dias int) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(x, y, n)), '[]') from (
    select round((dados->>'x')::numeric, 2) x, round((dados->>'y')::numeric, 3) y, count(*) n
    from public.eventos
    where tipo = 'clique' and pagina = p_pagina and dados->>'aparelho' = p_aparelho
      and criado_em >= now() - make_interval(days => dias)
    group by 1, 2 limit 5000
  ) t
$$;

revoke execute on function public.painel_metricas(int), public.mapa_calor(text, text, int) from public, anon;
grant execute on function public.painel_metricas(int), public.mapa_calor(text, text, int) to authenticated, service_role;

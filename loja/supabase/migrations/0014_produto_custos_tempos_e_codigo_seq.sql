-- Garante as colunas de tempo usadas pelo painel (3D e laminação) e
-- sincroniza a sequência do código GC com o maior código já usado,
-- para o insert de produto novo não colidir no índice único de codigo.
alter table public.produto_custos
  add column if not exists tempo_3d_min int,
  add column if not exists tempo_laminacao_min int;

select setval(
  'public.produtos_codigo_seq',
  coalesce((select max(substring(codigo from 3)::int) from public.produtos where codigo ~ '^GC[0-9]+$'), 0) + 1,
  false
);

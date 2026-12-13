-- A caixa GC0097 era exibida por R$ 12,90, embora o menor tamanho custe R$ 18,60.
-- A condição pelo preço antigo evita sobrescrever uma correção manual posterior.
update public.produtos
set preco = 18.60,
    preco_a_partir_de = true
where codigo = 'GC0097'
  and preco = 12.90;

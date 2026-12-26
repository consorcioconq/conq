// Perguntas do diagnóstico. Os pontos ficam só no servidor (lib/pontuacao.ts).
export type Opcao = { k: string; l: string };
export type Respostas = Record<string, string>;
export type Pergunta = { id: string; rotulo: string; titulo: string; ajuda?: string; opcoes: (r: Respostas) => Opcao[]; pular?: (r: Respostas) => boolean };

const lista = (...itens: [string, string][]): Opcao[] => itens.map(([k, l]) => ({ k, l }));

export const perguntas: Pergunta[] = [
  { id: "obj", rotulo: "Objetivo", titulo: "O que você quer conquistar?", opcoes: () => lista(["morar", "Imóvel para morar"], ["investir", "Imóvel para investir"], ["veiculo", "Carro, moto ou frota"], ["outro", "Outro objetivo ou empresa"], ["naosei", "Ainda não sei"]) },
  { id: "valor", rotulo: "Valor do bem", titulo: "Qual o valor aproximado?", pular: (r) => r.obj === "naosei",
    opcoes: (r) => r.obj === "veiculo"
      ? lista(["v1", "Até R$ 80 mil"], ["v2", "R$ 80 a 150 mil"], ["v3", "R$ 150 a 300 mil"], ["v4", "Acima de R$ 300 mil"])
      : lista(["i1", "Até R$ 150 mil"], ["i2", "R$ 150 a 300 mil"], ["i3", "R$ 300 a 600 mil"], ["i4", "R$ 600 mil a 1 milhão"], ["i5", "Acima de R$ 1 milhão"]) },
  { id: "prazo", rotulo: "Prazo", titulo: "Para quando você precisa do bem?", opcoes: () => lista(["p0", "Em até 3 meses"], ["p1", "De 3 a 12 meses"], ["p2", "De 1 a 3 anos"], ["p3", "Mais de 3 anos ou sem pressa"]) },
  { id: "urgencia", rotulo: "Urgência", titulo: "No consórcio o crédito não sai na hora. Faz sentido para você?", ajuda: "A contemplação é por sorteio ou lance, sem data garantida.", pular: (r) => r.prazo !== "p0",
    opcoes: () => lista(["planejar", "Sim, quero planejar"], ["agora", "Preciso do dinheiro agora"]) },
  { id: "sim", rotulo: "Simulação", titulo: "Você já simulou consórcio ou financiamento?", opcoes: () => lista(["s1", "Sim, estou comparando propostas"], ["s2", "Já simulei uma vez"], ["s3", "Pesquisei, mas não simulei"], ["s4", "É a primeira vez que pesquiso"]) },
  { id: "renda", rotulo: "Renda", titulo: "Qual renda mensal da família vocês conseguem comprovar?", ajuda: "Holerite, pró-labore, imposto de renda ou extrato.", opcoes: () => lista(["r1", "Até R$ 3 mil"], ["r2", "R$ 3 a 5 mil"], ["r3", "R$ 5 a 7 mil"], ["r4", "R$ 7 a 10 mil"], ["r5", "R$ 10 a 15 mil"], ["r6", "R$ 15 a 25 mil"], ["r7", "Acima de R$ 25 mil"]) },
  { id: "parcela", rotulo: "Parcela", titulo: "Qual parcela cabe no seu mês, sem apertar?", opcoes: () => lista(["c0", "Até R$ 400"], ["c1", "R$ 400 a 800"], ["c2", "R$ 800 a 1.500"], ["c3", "R$ 1.500 a 2.000"], ["c4", "R$ 2.000 a 3.000"], ["c5", "R$ 3.000 a 6.000"], ["c6", "Acima de R$ 6.000"]) },
  { id: "lance", rotulo: "Lance", titulo: "Você tem algum valor para dar de lance?",
    opcoes: (r) => lista(["l0", "Não tenho"], ["l1", "Até 10% do bem"], ["l2", "De 10% a 30%"], ["l3", "Mais de 30%"], ["l4", "Só o FGTS"]).filter((o) => o.k !== "l4" || r.obj === "morar" || r.obj === "investir") },
  { id: "decisor", rotulo: "Decisão", titulo: "Quem decide com você?", opcoes: () => lista(["d1", "Decido sozinho(a)"], ["d2", "Outra pessoa, e ela participa da conversa"], ["d3", "Outra pessoa, que não pode participar"]) },
  { id: "cpf", rotulo: "CPF", titulo: "Seu CPF está sem restrição hoje?", opcoes: () => lista(["f1", "Sim"], ["f2", "Tenho restrição e estou resolvendo"], ["f3", "Tenho restrição"]) },
];

export const ativas = (r: Respostas) => perguntas.filter((p) => !p.pular?.(r));

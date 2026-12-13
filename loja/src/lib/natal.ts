export type AvisoNatal = { titulo: string; texto: string; curto: string };

/** Data no fuso da loja, para o aviso virar no dia certo mesmo com o site em cache. */
function hojeNaLoja(agora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(agora);
}

export function avisoNatal(agora = new Date()): AvisoNatal | null {
  const hoje = hojeNaLoja(agora);
  if (hoje > "2026-12-24") return null;
  if (hoje <= "2026-12-14") {
    return {
      titulo: "Para receber antes do Natal",
      texto:
        "Envio para outros estados: pedido e prévia aprovados até 14/12. Retirada na loja: até 18/12 para peças de até 3 dias úteis. Peças de 5 a 7 dias e kits grandes: confirme no WhatsApp antes de pagar. O prazo de produção conta da aprovação da prévia.",
      curto: "🎄 Natal: envio até 14/12 · retirada até 18/12 (peças de até 3 dias úteis)",
    };
  }
  if (hoje <= "2026-12-18") {
    return {
      titulo: "Ainda dá para retirar antes do Natal",
      texto:
        "O prazo para envio a outros estados já fechou. Para retirada na loja, peça e aprove a prévia até 18/12 nas peças de até 3 dias úteis. Peças de 5 a 7 dias e kits grandes: confirme no WhatsApp antes de pagar.",
      curto: "🎄 Natal: retirada até 18/12 para peças de até 3 dias úteis",
    };
  }
  return {
    titulo: "Encomendas de Natal encerradas",
    texto:
      "Peças personalizadas pedidas agora ficam para depois do Natal. Pronta entrega e exceções: confirme no WhatsApp antes de pagar.",
    curto: "🎄 Encomendas personalizadas agora ficam para depois do Natal",
  };
}

"use client";
import { useRef, useState } from "react";

type Item = { nome: string; preco: string; descricao?: string };
type Pet = { nome: string; especie?: string; raca?: string; idade?: string; vacina?: string; coleira?: string };
type FotoNova = { tipo: "logo" | "produto" | "pet"; nome: string; dataUrl: string };

const campo = "w-full min-h-12 rounded-xl border-[1.5px] border-[var(--line)] bg-white px-3 text-base";
const rotulo = "flex flex-col gap-1 text-sm font-semibold";

async function comprimir(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const max = 1200, esc = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * esc); c.height = Math.round(bmp.height * esc);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82);
}

function BotaoFoto({ texto, onFoto }: { texto: string; onFoto: (f: File) => void }) {
  const cam = useRef<HTMLInputElement>(null), gal = useRef<HTMLInputElement>(null);
  const pegar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (f) onFoto(f); e.target.value = "";
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => cam.current?.click()}
        className="min-h-12 flex-1 rounded-xl bg-[var(--teal)] px-4 font-bold text-white">📷 Tirar foto</button>
      <button type="button" onClick={() => gal.current?.click()}
        className="min-h-12 flex-1 rounded-xl border-[1.5px] border-[var(--teal)] px-4 font-bold">{texto}</button>
      <input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={pegar} />
      <input ref={gal} type="file" accept="image/*" hidden onChange={pegar} />
    </div>
  );
}

export default function Formulario({ token, inicial }: {
  token: string;
  inicial: { nome: string; whatsapp: string; instagram: string; pix: string; cor: string;
    cardapio: Item[]; tipoNegocio: string; pets: Pet[]; querLogo: boolean; logoDescricao: string; status: string;
    previaTexto: string | null; previaUrl: string | null; fotosSalvas: number; promoUsado: boolean; temPromo: boolean };
}) {
  const [nome, setNome] = useState(inicial.nome);
  const [whatsapp, setWhatsapp] = useState(inicial.whatsapp);
  const [instagram, setInstagram] = useState(inicial.instagram);
  const [pix, setPix] = useState(inicial.pix);
  const [cor, setCor] = useState(inicial.cor);
  const [itens, setItens] = useState<Item[]>(inicial.cardapio.length ? inicial.cardapio : [{ nome: "", preco: "" }]);
  const [querLogo, setQuerLogo] = useState(inicial.querLogo);
  const [logoDescricao, setLogoDescricao] = useState(inicial.logoDescricao);
  const [tipoNegocio, setTipoNegocio] = useState(inicial.tipoNegocio === "petshop" ? "petshop" : "lanchonete");
  const [pets, setPets] = useState<Pet[]>(inicial.pets.length ? inicial.pets : [{ nome: "" }]);
  const [fotos, setFotos] = useState<FotoNova[]>([]);
  const [codigo, setCodigo] = useState("");
  const [promoUsado, setPromoUsado] = useState(inicial.promoUsado);
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function addFoto(tipo: "logo" | "produto" | "pet", f: File) {
    if (fotos.length >= 12) { setMsg("Máximo de 12 fotos por envio."); return; }
    const dataUrl = await comprimir(f);
    setFotos((v) => [...v, { tipo, nome: f.name, dataUrl }]);
  }

  async function resgatar() {
    setOcupado(true); setMsg("");
    try {
      const r = await fetch(`/api/cliente/${token}`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ acao: "resgatar", codigo }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.erro ?? "Não consegui ativar. Tenta de novo.");
      setPromoUsado(true);
      setMsg("Código ativado! Agora preenche suas informações e envia para a G-Code.");
    } catch (e) { setMsg(e instanceof Error ? e.message : "Erro ao ativar."); }
    setOcupado(false);
  }

  async function enviar(acao: "salvar" | "enviar" | "aprovar") {
    setOcupado(true); setMsg("");
    try {
      const r = await fetch(`/api/cliente/${token}`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ acao, nome, whatsapp, instagram, pix, cor,
          cardapio: itens.filter((i) => i.nome.trim()), tipoNegocio, pets: pets.filter((p) => p.nome.trim()), querLogo, logoDescricao, fotos }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.erro ?? "Não consegui enviar. Tenta de novo.");
      setFotos([]);
      setMsg(acao === "aprovar" ? "Prévia aprovada! A G-Code vai produzir seu kit."
        : acao === "enviar" ? "Recebido! A G-Code vai montar a prévia e te mostrar aqui antes de produzir."
        : "Salvo. Pode voltar neste link quando quiser continuar.");
    } catch (e) { setMsg(e instanceof Error ? e.message : "Erro ao enviar."); }
    setOcupado(false);
  }

  return (
    <div className="flex flex-col gap-5">
      {inicial.previaTexto || inicial.previaUrl ? (
        <section className="rounded-2xl border-2 border-[var(--teal)] bg-white p-4">
          <h2 className="text-xl font-bold mb-2">Sua prévia</h2>
          {inicial.previaUrl && /* eslint-disable-next-line @next/next/no-img-element */
            <img src={inicial.previaUrl} alt="Prévia do kit" className="w-full rounded-xl mb-3" />}
          {inicial.previaTexto && <p className="whitespace-pre-line mb-3">{inicial.previaTexto}</p>}
          <button disabled={ocupado} onClick={() => enviar("aprovar")}
            className="min-h-12 w-full rounded-xl bg-[var(--coral)] font-bold text-white disabled:opacity-50">
            Aprovar prévia</button>
          <p className="text-sm mt-2">Quer mudar alguma coisa? Ajusta abaixo e aperta “Enviar para a G-Code” de novo.</p>
        </section>
      ) : null}

      {inicial.temPromo && (
        <section className="rounded-2xl border-2 border-dashed border-[var(--teal)] bg-white p-4 flex flex-col gap-3">
          <h2 className="text-xl font-bold">Código promocional</h2>
          {promoUsado ? (
            <p className="font-semibold">✓ Código ativado. Seu kit cortesia está garantido.</p>
          ) : (
            <>
              <p className="text-sm">Digita o código que você recebeu da G-Code para ativar seu kit cortesia.</p>
              <div className="flex gap-2">
                <input className={campo + " uppercase"} value={codigo} autoCapitalize="characters"
                  onChange={(e) => setCodigo(e.target.value)} placeholder="CORTESIA-XXXXXX" />
                <button type="button" disabled={ocupado || !codigo.trim()} onClick={resgatar}
                  className="min-h-12 shrink-0 rounded-xl bg-[var(--teal)] px-5 font-bold text-white disabled:opacity-50">
                  Ativar</button>
              </div>
            </>
          )}
        </section>
      )}

      <section className="rounded-2xl bg-white p-4 flex flex-col gap-3 shadow-sm">
        <h2 className="text-xl font-bold">Seu negócio</h2>
        <label className={rotulo}>Tipo de negócio
          <select className={campo} value={tipoNegocio} onChange={(e) => setTipoNegocio(e.target.value)}>
            <option value="lanchonete">Lanchonete</option>
            <option value="petshop">Pet shop</option>
          </select></label>
        <label className={rotulo}>{tipoNegocio === "petshop" ? "Nome do pet shop" : "Nome da lanchonete"}
          <input className={campo} value={nome} onChange={(e) => setNome(e.target.value)} /></label>
        <label className={rotulo}>WhatsApp
          <input className={campo} inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="(73) 99999-9999" /></label>
        <label className={rotulo}>Instagram
          <input className={campo} value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@sualanchonete" /></label>
        <label className={rotulo}>Chave Pix (a G-Code confere com você antes de gravar o QR Code)
          <input className={campo} value={pix} onChange={(e) => setPix(e.target.value)} /></label>
        <label className={rotulo}>Cor que você mais usa
          <input className={campo} value={cor} onChange={(e) => setCor(e.target.value)} placeholder="Ex.: vermelho e amarelo" /></label>
      </section>

      <section className="rounded-2xl bg-white p-4 flex flex-col gap-3 shadow-sm">
        <h2 className="text-xl font-bold">Logo</h2>
        <p className="text-sm">Já tem logo? Tira foto ou escolhe da galeria. Não tem? Marca abaixo que a gente gera uma.</p>
        <BotaoFoto texto="Escolher logo da galeria" onFoto={(f) => addFoto("logo", f)} />
        <label className="flex items-center gap-2 font-semibold min-h-11">
          <input type="checkbox" className="h-5 w-5" checked={querLogo} onChange={(e) => setQuerLogo(e.target.checked)} />
          Não tenho logo, gera uma pra mim
        </label>
        {querLogo && <label className={rotulo}>Como você imagina a logo? (estilo, cor, desenho)
          <textarea className={campo + " py-2"} rows={3} value={logoDescricao}
            onChange={(e) => setLogoDescricao(e.target.value)}
            placeholder="Ex.: nome em letra forte, um lanche desenhado, vermelho e amarelo" /></label>}
      </section>

      <section className="rounded-2xl bg-white p-4 flex flex-col gap-3 shadow-sm">
        <h2 className="text-xl font-bold">{tipoNegocio === "petshop" ? "Serviços e produtos" : "Cardápio"}</h2>
        {itens.map((it, i) => (
          <div key={i} className="flex gap-2">
            <input className={campo} placeholder={tipoNegocio === "petshop" ? "Serviço/produto" : "Produto"} value={it.nome}
              onChange={(e) => setItens(itens.map((x, j) => j === i ? { ...x, nome: e.target.value } : x))} />
            <input className={campo + " max-w-28"} placeholder="R$" inputMode="decimal" value={it.preco}
              onChange={(e) => setItens(itens.map((x, j) => j === i ? { ...x, preco: e.target.value } : x))} />
            <button type="button" aria-label="Remover" className="min-w-11 rounded-xl border"
              onClick={() => setItens(itens.filter((_, j) => j !== i))}>×</button>
          </div>
        ))}
        <button type="button" className="min-h-11 rounded-xl border-[1.5px] border-dashed font-semibold"
          onClick={() => setItens([...itens, { nome: "", preco: "" }])}>+ Adicionar produto</button>
      </section>

      {tipoNegocio === "petshop" && (
      <section className="rounded-2xl bg-white p-4 flex flex-col gap-3 shadow-sm">
        <h2 className="text-xl font-bold">Pets</h2>
        <p className="text-sm">Para cartão de vacina impresso, coleira e tag com nome. Preenche um pet por vez.</p>
        {pets.map((pet, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-xl border p-3">
            <div className="flex gap-2">
              <input className={campo} placeholder="Nome do pet" value={pet.nome}
                onChange={(e) => setPets(pets.map((x, j) => j === i ? { ...x, nome: e.target.value } : x))} />
              <button type="button" aria-label="Remover pet" className="min-w-11 rounded-xl border"
                onClick={() => setPets(pets.filter((_, j) => j !== i))}>×</button>
            </div>
            <div className="flex gap-2">
              <input className={campo} placeholder="Espécie (cão, gato)" value={pet.especie ?? ""}
                onChange={(e) => setPets(pets.map((x, j) => j === i ? { ...x, especie: e.target.value } : x))} />
              <input className={campo} placeholder="Raça" value={pet.raca ?? ""}
                onChange={(e) => setPets(pets.map((x, j) => j === i ? { ...x, raca: e.target.value } : x))} />
              <input className={campo} placeholder="Idade" value={pet.idade ?? ""}
                onChange={(e) => setPets(pets.map((x, j) => j === i ? { ...x, idade: e.target.value } : x))} />
            </div>
            <textarea className={campo + " py-2"} rows={2} placeholder="Vacinas e datas (para o cartão de vacina)"
              value={pet.vacina ?? ""} onChange={(e) => setPets(pets.map((x, j) => j === i ? { ...x, vacina: e.target.value } : x))} />
            <input className={campo} placeholder="Coleira/tag: nome e telefone para gravar" value={pet.coleira ?? ""}
              onChange={(e) => setPets(pets.map((x, j) => j === i ? { ...x, coleira: e.target.value } : x))} />
          </div>
        ))}
        <button type="button" className="min-h-11 rounded-xl border-[1.5px] border-dashed font-semibold"
          onClick={() => setPets([...pets, { nome: "" }])}>+ Adicionar pet</button>
        <BotaoFoto texto="Foto do pet da galeria" onFoto={(f) => addFoto("pet", f)} />
      </section>
      )}

      <section className="rounded-2xl bg-white p-4 flex flex-col gap-3 shadow-sm">
        <h2 className="text-xl font-bold">Fotos dos produtos</h2>
        <p className="text-sm">Tira foto agora ou escolhe da galeria. {inicial.fotosSalvas > 0 && `Você já mandou ${inicial.fotosSalvas} foto(s).`}</p>
        <BotaoFoto texto="Escolher da galeria" onFoto={(f) => addFoto("produto", f)} />
        {fotos.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {fotos.map((f, i) => (
              <figure key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.dataUrl} alt={f.tipo === "logo" ? "Logo" : f.tipo === "pet" ? "Pet" : "Produto"} className="aspect-square w-full rounded-xl object-cover" />
                <figcaption className="text-xs text-center">{f.tipo === "logo" ? "Logo" : f.tipo === "pet" ? "Pet" : "Produto"}</figcaption>
                <button type="button" aria-label="Remover foto"
                  className="absolute right-1 top-1 h-8 w-8 rounded-full bg-black/70 text-white"
                  onClick={() => setFotos(fotos.filter((_, j) => j !== i))}>×</button>
              </figure>
            ))}
          </div>
        )}
      </section>

      {msg && <p className="rounded-xl bg-[var(--sel)] p-3 font-semibold" role="status">{msg}</p>}
      <div className="flex flex-col gap-2 pb-8">
        <button disabled={ocupado} onClick={() => enviar("enviar")}
          className="min-h-14 rounded-xl bg-[var(--coral)] text-lg font-bold text-white disabled:opacity-50">
          Enviar para a G-Code</button>
        <button disabled={ocupado} onClick={() => enviar("salvar")}
          className="min-h-12 rounded-xl border-[1.5px] font-bold disabled:opacity-50">
          Salvar e continuar depois</button>
      </div>
    </div>
  );
}

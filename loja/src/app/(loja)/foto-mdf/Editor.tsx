"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Recorte from "@/components/loja/Recorte";
import { WHATSAPP } from "@/lib/catalogo";
import { aplicar, preparar } from "@/lib/recorte";

type Formato = "retangulo" | "coracao" | "redondo";
const FORMATOS: {id:Formato;nome:string;tamanhos:string[]}[] = [
 {id:"retangulo",nome:"Placa retangular",tamanhos:["10 × 15 cm","15 × 20 cm","20 × 30 cm"]},
 {id:"coracao",nome:"Coração",tamanhos:["12 cm","15 cm","20 cm"]},
 {id:"redondo",nome:"Chaveiro redondo",tamanhos:["5 cm","6 cm","7 cm"]},
];
const inp:React.CSSProperties={width:"100%",padding:"10px",borderRadius:10,border:"1px solid #cbd5e1",fontSize:16};
const rot:React.CSSProperties={display:"block",fontSize:13,fontWeight:800,margin:"14px 0 6px"};
const chip=(a:boolean):React.CSSProperties=>({padding:"9px 12px",borderRadius:999,cursor:"pointer",fontWeight:800,border:a?"2px solid #0E3A4F":"1px solid #cbd5e1",background:a?"#0E3A4F":"#fff",color:a?"#fff":"#0E3A4F"});

function caminho(ctx:CanvasRenderingContext2D,f:Formato,w:number,h:number){
 ctx.beginPath();
 if(f==="redondo"){ctx.arc(w/2,h/2,Math.min(w,h)/2-8,0,Math.PI*2);}
 else if(f==="coracao"){
  const x=w/2,y=h*.28,s=Math.min(w,h);
  ctx.moveTo(x,h*.92);
  ctx.bezierCurveTo(w*.08,h*.62,w*.04,h*.38,w*.18,h*.22);
  ctx.bezierCurveTo(w*.32,h*.06,x,h*.16,x,y);
  ctx.bezierCurveTo(x,h*.16,w*.68,h*.06,w*.82,h*.22);
  ctx.bezierCurveTo(w*.96,h*.38,w*.92,h*.62,x,h*.92);
 } else {ctx.roundRect(8,8,w-16,h-16,24);}
 ctx.closePath();
}

export default function Editor(){
 const canvas=useRef<HTMLCanvasElement>(null);
 const [foto,setFoto]=useState<HTMLCanvasElement|null>(null);
 const [alfa,setAlfa]=useState<Uint8ClampedArray|null>(null);
 const img=useMemo(()=>foto&&aplicar(foto,alfa),[foto,alfa]);
 const [arquivo,setArquivo]=useState("");
 const [formato,setFormato]=useState<Formato>("retangulo");
 const [tamanho,setTamanho]=useState(FORMATOS[0].tamanhos[1]);
 const [nome,setNome]=useState("");
 const [contraste,setContraste]=useState(28);
 const [brilho,setBrilho]=useState(8);
 const [zoom,setZoom]=useState(100);
 const [posX,setPosX]=useState(50);
 const [posY,setPosY]=useState(50);

 const formatoAtual=FORMATOS.find(f=>f.id===formato)!;
 useEffect(()=>{ if(!formatoAtual.tamanhos.includes(tamanho)) setTamanho(formatoAtual.tamanhos[0]); },[formato]); // eslint-disable-line

 useEffect(()=>{
  const c=canvas.current; if(!c) return;
  const ctx=c.getContext("2d"); if(!ctx) return;
  const w=c.width,h=c.height;
  ctx.clearRect(0,0,w,h);
  // fundo madeira clara
  const g=ctx.createLinearGradient(0,0,w,h); g.addColorStop(0,"#e8c79a"); g.addColorStop(.5,"#d9ae78"); g.addColorStop(1,"#e5c08d");
  caminho(ctx,formato,w,h); ctx.fillStyle=g; ctx.fill(); ctx.save(); caminho(ctx,formato,w,h); ctx.clip();
  // veios suaves
  ctx.globalAlpha=.12; ctx.strokeStyle="#8a5a2b";
  for(let i=0;i<28;i++){ctx.beginPath();ctx.moveTo(0,i*24+((i*37)%13));ctx.bezierCurveTo(w*.3,i*24+8,w*.7,i*24-8,w,i*24+4);ctx.stroke();}
  ctx.globalAlpha=1;
  if(img){
   const tmp=document.createElement("canvas"); tmp.width=360; tmp.height=360;
   const t=tmp.getContext("2d")!;
   const escala=Math.max(tmp.width/img.width,tmp.height/img.height)*(zoom/100);
   const dw=img.width*escala,dh=img.height*escala;
   const dx=(tmp.width-dw)*(posX/100),dy=(tmp.height-dh)*(posY/100);
   t.fillStyle=alfa?"#fff":"#ddd";t.fillRect(0,0,360,360);t.drawImage(img,dx,dy,dw,dh);
   const dados=t.getImageData(0,0,360,360),p=dados.data;
   const cinza=new Float32Array(360*360);
   for(let i=0,j=0;i<p.length;i+=4,j++){
    let v=.299*p[i]+.587*p[i+1]+.114*p[i+2];
    v=((v-128)*(1+contraste/70))+128+brilho;
    cinza[j]=p[i]===255&&p[i+1]===255&&p[i+2]===255&&alfa?255:Math.max(0,Math.min(255,v));
   }
   // Floyd–Steinberg: pontos pretos/brancos, leitura de queima do laser
   for(let y=0;y<360;y++)for(let x=0;x<360;x++){
    const j=y*360+x,velho=cinza[j],novo=velho<128?0:255,erro=velho-novo;
    cinza[j]=novo;
    if(x+1<360)cinza[j+1]+=erro*7/16;
    if(y+1<360){if(x>0)cinza[j+359]+=erro*3/16;cinza[j+360]+=erro*5/16;if(x+1<360)cinza[j+361]+=erro/16;}
   }
   for(let j=0;j<cinza.length;j++){const i=j*4;const queimado=cinza[j]===0;p[i]=queimado?74:232;p[i+1]=queimado?45:199;p[i+2]=queimado?28:154;p[i+3]=255;}
   t.putImageData(dados,0,0);
   ctx.globalAlpha=.94;
   const margem=formato==="redondo"?34:26;
   ctx.drawImage(tmp,margem,margem,w-margem*2,h-margem*2-(nome?54:10));
   ctx.globalAlpha=1;
  } else {
   ctx.fillStyle="#0E3A4F";ctx.textAlign="center";ctx.font="800 34px system-ui";
   ctx.fillText("Sua foto aqui",w/2,h/2-12);
   ctx.font="600 22px system-ui";ctx.fillStyle="#475569";
   ctx.fillText("Toque em escolher foto",w/2,h/2+28);
  }
  if(nome.trim()){
   ctx.fillStyle="#4a2d1c";ctx.textAlign="center";
   ctx.font="italic 700 46px Georgia,serif";
   ctx.fillText(nome.trim().slice(0,24),w/2,h-34,w-90);
  }
  ctx.restore();
  caminho(ctx,formato,w,h);ctx.strokeStyle="#9a6a38";ctx.lineWidth=5;ctx.stroke();
  if(formato==="redondo"){
   ctx.beginPath();ctx.arc(w/2,42,25,0,Math.PI*2);ctx.strokeStyle="#94a3b8";ctx.lineWidth=10;ctx.stroke();
   ctx.beginPath();ctx.arc(w/2,72,13,0,Math.PI*2);ctx.fillStyle="#FBF8F3";ctx.fill();ctx.strokeStyle="#9a6a38";ctx.lineWidth=4;ctx.stroke();
  }
 },[img,alfa,formato,nome,contraste,brilho,zoom,posX,posY]);

 function escolher(e:React.ChangeEvent<HTMLInputElement>){
  const f=e.target.files?.[0]; if(!f)return;
  setArquivo(f.name);
  const url=URL.createObjectURL(f),im=new Image();
  im.onload=()=>{setAlfa(null);setFoto(preparar(im));}; im.src=url;
 }
 const pedido=useMemo(()=>{
  const texto=["Olá, G-Code! Montei a prévia da minha foto gravada em MDF no site e quero a produção.",
   `Formato: ${formatoAtual.nome}`,`Tamanho: ${tamanho}`,
   nome.trim()?`Nome/texto: ${nome.trim()}`:null,
   alfa?"Fundo da foto: retirado":null,
   arquivo?`Foto escolhida: ${arquivo} (vou enviar a foto original nesta conversa)`: "Vou enviar a foto original nesta conversa",
   "Pode confirmar valor e prazo antes de produzir?"].filter(Boolean).join("\n");
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
 },[formatoAtual,tamanho,nome,arquivo,alfa]);

 return <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:24,margin:"18px 0 44px"}}>
  <div>
   <label style={{...chip(false),display:"block",textAlign:"center",padding:16,background:"#D9502F",color:"#fff",borderColor:"#D9502F"}}>
    📷 Escolher foto do celular
    <input type="file" accept="image/*" onChange={escolher} style={{display:"none"}} />
   </label>
   {arquivo&&<p style={{color:"#475569",fontSize:13}}>Foto: {arquivo}. Ela fica só no seu celular nesta prévia; envie a original no WhatsApp ao pedir.</p>}
   {foto&&<Recorte foto={foto} alfa={alfa} aoMudar={setAlfa} />}
   <span style={rot}>Formato da peça</span>
   <div style={{display:"flex",flexWrap:"wrap",gap:7}}>{FORMATOS.map(f=><button key={f.id} type="button" style={chip(f.id===formato)} onClick={()=>setFormato(f.id)}>{f.nome}</button>)}</div>
   <span style={rot}>Tamanho</span>
   <div style={{display:"flex",flexWrap:"wrap",gap:7}}>{formatoAtual.tamanhos.map(t=><button key={t} type="button" style={chip(t===tamanho)} onClick={()=>setTamanho(t)}>{t}</button>)}</div>
   <label style={rot}>Nome ou texto (opcional)</label>
   <input style={inp} value={nome} maxLength={24} onChange={e=>setNome(e.target.value)} placeholder="Ex.: Thor, Ana & João, Mãe" />
   {([["Zoom da foto",zoom,setZoom,80,180],["Posição horizontal",posX,setPosX,0,100],["Posição vertical",posY,setPosY,0,100],["Contraste da queima",contraste,setContraste,-30,80],["Brilho",brilho,setBrilho,-50,50]] as const).map(([rotulo,valor,set,min,max])=>(
    <label key={rotulo} style={rot}>{rotulo}: {valor}
     <input type="range" min={min} max={max} value={valor} onChange={e=>set(Number(e.target.value))} style={{width:"100%"}} />
    </label>))}
   <a href={pedido} target="_blank" rel="noreferrer" style={{display:"inline-block",marginTop:16,background:"#0E3A4F",color:"#fff",padding:"14px 20px",borderRadius:12,fontWeight:900,textDecoration:"none"}}>Pedir essa foto em MDF no WhatsApp</a>
   <p style={{color:"#64748b",fontSize:13}}>Foto com rosto/pet bem iluminado e fundo simples grava melhor. A equipe confere a foto original e mostra a prévia final antes de produzir.</p>
  </div>
  <div style={{alignSelf:"start",position:"sticky",top:16}}>
   <canvas ref={canvas} width={640} height={640} aria-label="Prévia da foto gravada em MDF" style={{width:"100%",height:"auto",display:"block",background:"#FBF8F3",borderRadius:18}} />
   <p style={{color:"#475569",fontSize:14,textAlign:"center"}}>{formatoAtual.nome} · {tamanho} · prévia em pontos de queima do laser. A peça real é MDF cru gravado, sem cor.</p>
  </div>
 </div>;
}

'use client';
import {useState} from 'react';
import {manifesto} from '@/lib/manifesto';
const estados='AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
export default function SignForm(){
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [success,setSuccess]=useState(false);
 const [category,setCategory]=useState('profissional');
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setMessage('');
  const form=new FormData(e.currentTarget);
  const data=Object.fromEntries(form.entries());
  data.category=category;
  data.updates=form.has('updates')?'true':'false';
  data.ref=new URLSearchParams(window.location.search).get('ref')||'';
  try{
   const r=await fetch('/api/sign',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
   const j=await r.json();setMessage(j.message||'Não foi possível enviar sua adesão.');
   if(r.ok){setSuccess(true);e.currentTarget.reset();}
  }catch{setMessage('Falha de conexão. Tente novamente.')}finally{setBusy(false)}
 }
 return <section id="assinar" className="panel p-6 md:p-10 max-w-4xl mx-auto">
 <p className="text-lime-300 uppercase text-xs tracking-widest font-bold">Movimento nacional independente</p>
 <h2 className="text-3xl font-black mt-2 mb-4">Sua voz tem força. Participe.</h2>
 <div className="grid md:grid-cols-3 gap-3 mb-6 text-sm"><div className="rounded-lg border border-white/10 p-3">01 · Leia as propostas</div><div className="rounded-lg border border-white/10 p-3">02 · Preencha os dados</div><div className="rounded-lg border border-white/10 p-3">03 · Confirme seu e-mail</div></div>
 <p className="subtle mb-6">O apoio é gratuito. Sua assinatura somente conta após a confirmação do e-mail. Não é necessário informar CPF.</p>
 {success?<div className="bg-lime-300/10 border border-lime-300/30 p-6 rounded-xl"><h3 className="text-xl font-bold text-lime-300">Confira sua caixa de entrada</h3><p className="mt-3">{message}</p><p className="subtle mt-3 text-sm">Se não encontrar, consulte a pasta de spam. O link expira em 24 horas.</p></div>:<>
 <div className="bg-black/30 border border-white/10 rounded-xl p-4 mb-7"><h3 className="font-bold mb-3">Manifesto integral · versão 1.0</h3><pre className="whitespace-pre-wrap font-sans text-sm leading-6 text-neutral-300 max-h-72 overflow-y-auto" tabIndex={0}>{manifesto}</pre></div>
 <form onSubmit={submit} className="grid gap-5"><div className="grid md:grid-cols-2 gap-4">
 <div className="field"><label htmlFor="name">Nome completo *</label><input id="name" name="name" autoComplete="name" required minLength={3} maxLength={180}/></div>
 <div className="field"><label htmlFor="email">E-mail *</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={320}/></div>
 <div className="field"><label htmlFor="state">Estado *</label><select id="state" name="state" required defaultValue=""><option value="" disabled>Selecione</option>{estados.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
 <div className="field"><label htmlFor="city">Cidade *</label><input id="city" name="city" required maxLength={130}/></div>
 <div className="field"><label htmlFor="category">Categoria *</label><select id="category" name="category" value={category} onChange={e=>setCategory(e.target.value)}><option value="profissional">Profissional com registro CREF</option><option value="estudante">Estudante de Educação Física</option></select></div>
 {category==='profissional'?<><div className="field"><label htmlFor="cref">Número CREF *</label><input id="cref" name="cref" required maxLength={60}/></div><div className="field"><label htmlFor="crefRegion">Região do CREF *</label><input id="crefRegion" name="crefRegion" required maxLength={60} placeholder="Ex.: CREF2/RS"/></div></>:<><div className="field"><label htmlFor="institution">Faculdade (opcional)</label><input id="institution" name="institution" maxLength={180}/></div><div className="field"><label htmlFor="semester">Semestre (opcional)</label><input id="semester" name="semester" type="number" min="1" max="20"/></div></>}</div>
 <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
 <label className="flex items-start gap-3"><input className="!w-4 mt-1" type="checkbox" name="read" required/><span>Declaro que li integralmente o manifesto e concordo em registrar minha adesão às reivindicações apresentadas. *</span></label>
 <label className="flex items-start gap-3"><input className="!w-4 mt-1" type="checkbox" name="aware" required/><span>Estou ciente de que esta assinatura representa apoio coletivo e não altera obrigações legais perante o conselho profissional. *</span></label>
 <label className="flex items-start gap-3"><input className="!w-4 mt-1" type="checkbox" name="updates"/><span>Autorizo receber atualizações por e-mail sobre o andamento do movimento (opcional).</span></label>
 <p className="text-xs subtle">Leia os <a className="link" href="/termos">termos de participação</a> e a <a className="link" href="/privacidade">política de privacidade</a>.</p>
 <button disabled={busy} className="btn disabled:opacity-50" type="submit">{busy?'Enviando solicitação…':'ASSINAR E RECEBER LINK DE CONFIRMAÇÃO'}</button>{message&&<p role="status" className="text-amber-200">{message}</p>}
 </form></>}</section>
}

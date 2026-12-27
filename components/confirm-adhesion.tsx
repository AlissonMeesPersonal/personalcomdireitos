'use client';
import {useState} from 'react';
export default function ConfirmAdhesion({token}:{token:string}){
 const [status,setStatus]=useState<'idle'|'loading'|'success'|'error'>('idle');
 const [result,setResult]=useState<{id:string,name:string}|null>(null);
 const [error,setError]=useState('');
 const [copied,setCopied]=useState(false);
 async function confirm(){
  setStatus('loading');
  try{const r=await fetch('/api/confirmar',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token})});const j=await r.json();if(!r.ok)throw new Error(j.message||'Falha na confirmação');setResult(j);setStatus('success')}
  catch(e){setError(e instanceof Error?e.message:'Ocorreu um erro.');setStatus('error')}
 }
 const url=typeof window!=='undefined'&&result?new URL('/?ref='+result.id,window.location.origin).toString():'';
 const wa='💪 Nossa profissão precisa ser ouvida! Eu já assinei o manifesto PERSONAL COM DIREITOS, por regras justas, fiscalização e valorização da Educação Física. Conheça e participe: '+url;
 return <main className="min-h-screen grid place-items-center px-5 py-12"><div className="panel max-w-xl w-full p-6 md:p-10 text-center">
 <div className="text-lime-300 text-4xl mb-4">{status==='success'?'✓':'✊'}</div>
 <h1 className="text-3xl font-black">{status==='success'?'SUA VOZ FAZ PARTE DESSE MOVIMENTO!':'Confirme sua adesão'}</h1>
 {status==='success'&&result?<><p className="subtle my-5">Sua assinatura foi confirmada. Obrigado por fortalecer essa mobilização independente.</p><p className="text-xs subtle break-all mb-5">Número de adesão: {result.id}</p>
 <div className="flex flex-col gap-3">
 <a href={'https://wa.me/?text='+encodeURIComponent(wa)} target="_blank" rel="noreferrer" className="btn">Compartilhar no WhatsApp</a>
 <button className="border border-white/20 p-3 rounded-xl font-bold" onClick={async()=>{await navigator.clipboard.writeText(url);setCopied(true)}}>{copied?'Link copiado!':'Copiar link de convite'}</button>
 <a className="border border-white/20 p-3 rounded-xl font-bold" href={'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)} target="_blank" rel="noreferrer">Compartilhar no Facebook</a>
 <button className="border border-white/20 p-3 rounded-xl font-bold" onClick={()=>window.print()}>Imprimir / salvar comprovante</button>
 </div><p className="subtle text-xs mt-5">O comprovante registra apoio ao movimento, não é assinatura eletrônica qualificada.</p></>:<>
 <p className="subtle my-6">Ao confirmar seu e-mail, sua adesão será incluída no contador nacional.</p>
 <button className="btn w-full" onClick={confirm} disabled={status==='loading'||!token}>{status==='loading'?'Confirmando…':'CONFIRMAR MINHA ASSINATURA'}</button>
 {status==='error'&&<p role="alert" className="text-red-300 mt-4">{error}</p>}
 {!token&&<p className="text-red-300 text-sm mt-4">O link não contém token de confirmação.</p>}
 </>}
 <a className="link inline-block mt-8" href="/">Voltar ao manifesto</a></div></main>
}

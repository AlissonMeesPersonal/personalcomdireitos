import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {db} from '@/lib/db';
import {signatories,confirmations} from '@/lib/schema';
import {and,eq,gt,isNotNull,isNull} from 'drizzle-orm';
import {createHash,randomBytes} from 'crypto';
export const runtime='nodejs';
const states=['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'] as const;
const schema=z.object({
 name:z.string().trim().min(3).max(180),
 email:z.email().max(320).transform(v=>v.trim().toLowerCase()),
 state:z.enum(states),city:z.string().trim().min(2).max(130),
 category:z.enum(['profissional','estudante']),
 cref:z.string().trim().max(60).optional(),
 crefRegion:z.string().trim().max(60).optional(),
 institution:z.string().trim().max(180).optional(),
 semester:z.union([z.string(),z.number()]).optional(),
 read:z.literal('on'),aware:z.literal('on'),
 updates:z.string().optional(),ref:z.string().optional(),
 website:z.string().max(200).optional()
});
const message='Se o endereço for válido e estiver apto à adesão, você receberá um link para confirmar sua participação.';
export async function POST(req:NextRequest){
 try{
  if(!db||!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM||!process.env.APP_URL)
   return NextResponse.json({message:'A confirmação por e-mail ainda está sendo configurada. Nenhuma adesão foi enviada.'},{status:503});
  const data=await req.json();
  const parsed=schema.safeParse(data);
  if(!parsed.success)return NextResponse.json({message:'Revise seus dados e marque os dois aceites obrigatórios.'},{status:400});
  const p=parsed.data;
  if(p.website)return NextResponse.json({message});
  if(p.category==='profissional'&&(!p.cref||!p.crefRegion))return NextResponse.json({message:'Informe número e região do CREF.'},{status:400});
  const semester=p.semester===''||p.semester===undefined?undefined:Number(p.semester);
  if(semester!==undefined&&(!Number.isInteger(semester)||semester<1||semester>20))return NextResponse.json({message:'Semestre inválido.'},{status:400});
  const matches=await db.select({id:signatories.id,confirmedAt:signatories.confirmedAt}).from(signatories).where(eq(signatories.email,p.email)).limit(1);
  if(matches[0]?.confirmedAt)return NextResponse.json({message:'Este e-mail já possui adesão confirmada.'},{status:409});
  // Limit email link requests: 1 request / 15 min for an unconfirmed email.
  const now=new Date();
  const recent=await db.select({createdAt:confirmations.createdAt}).from(confirmations)
   .where(and(eq(confirmations.signatoryId,matches[0]?.id??'00000000-0000-0000-0000-000000000000'),gt(confirmations.createdAt,new Date(now.getTime()-15*60*1000))))
   .limit(1);
  if(recent.length)return NextResponse.json({message:'Já enviamos recentemente um link. Verifique seu e-mail ou tente novamente em 15 minutos.'},{status:429});
  let referral: string | undefined;
  if(p.ref&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.ref)){
   const found=await db.select({id:signatories.id}).from(signatories).where(and(eq(signatories.id,p.ref),isNotNull(signatories.confirmedAt))).limit(1);
   if(found.length)referral=found[0].id;
  }
  const rows=await db.insert(signatories).values({
   name:p.name,email:p.email,state:p.state,city:p.city,category:p.category,
   cref:p.category==='profissional'?p.cref:undefined,crefRegion:p.category==='profissional'?p.crefRegion:undefined,
   institution:p.category==='estudante'?p.institution:undefined,semester:p.category==='estudante'?semester:undefined,
   consentUpdates:p.updates==='true',referredBy:referral
  }).onConflictDoUpdate({target:signatories.email,set:{
   name:p.name,state:p.state,city:p.city,category:p.category,
   cref:p.category==='profissional'?p.cref:null,crefRegion:p.category==='profissional'?p.crefRegion:null,
   institution:p.category==='estudante'?p.institution:null,semester:p.category==='estudante'?semester:null,
   consentUpdates:p.updates==='true',consentAt:new Date()
  }}).returning({id:signatories.id,confirmedAt:signatories.confirmedAt});
  const person=rows[0];
  if(person.confirmedAt)return NextResponse.json({message:'Este e-mail já possui adesão confirmada.'},{status:409});
  const token=randomBytes(32).toString('hex');
  const [confirmation]=await db.insert(confirmations).values({
   signatoryId:person.id,tokenHash:createHash('sha256').update(token).digest('hex'),
   expiresAt:new Date(Date.now()+24*60*60*1000)
  }).returning({id:confirmations.id});
  const verifyUrl=new URL('/confirmar',process.env.APP_URL);
  verifyUrl.searchParams.set('token',token);
  const response=await fetch('https://api.resend.com/emails',{
   method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},
   body:JSON.stringify({from:process.env.EMAIL_FROM,to:[p.email],subject:'Confirme sua adesão | Personal com Direitos',
    html:`<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto"><h1>PERSONAL COM DIREITOS</h1><p>Recebemos seu pedido de adesão ao manifesto nacional.</p><p><a href="${verifyUrl.toString()}" style="display:inline-block;background:#b7ff36;color:#101214;padding:14px 18px;font-weight:bold;text-decoration:none;border-radius:8px">Confirmar minha adesão</a></p><p>Link válido por 24 horas e de uso único.</p><p>Se você não solicitou esta adesão, ignore a mensagem.</p><p>Este movimento é independente e a assinatura não suspende obrigações perante o conselho.</p></div>`})
  });
  if(!response.ok){
   await db.delete(confirmations).where(eq(confirmations.id,confirmation.id));
   return NextResponse.json({message:'O envio do e-mail falhou. Tente novamente mais tarde.'},{status:502});
  }
  return NextResponse.json({message});
 }catch{return NextResponse.json({message:'Não foi possível processar a adesão.'},{status:500})}
}

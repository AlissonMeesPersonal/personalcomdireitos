import {NextRequest,NextResponse} from 'next/server';import {z} from 'zod';import {db} from '@/lib/db';import {signatories,confirmations} from '@/lib/schema';import {eq} from 'drizzle-orm';import {createHash,randomBytes} from 'crypto';
export const runtime='nodejs';
const schema=z.object({name:z.string().trim().min(3).max(180),email:z.email().max(320).transform(v=>v.trim().toLowerCase()),state:z.string().regex(/^[A-Z]{2}$/),city:z.string().trim().min(2).max(130),category:z.enum(['profissional','estudante']),cref:z.string().optional(),crefRegion:z.string().optional(),institution:z.string().optional(),semester:z.union([z.string(),z.number()]).optional(),read:z.literal('on'),aware:z.literal('on'),updates:z.string().optional(),ref:z.string().optional()});
export async function POST(req:NextRequest){try{
if(!db)return NextResponse.json({message:'Serviço de adesão ainda não configurado.'},{status:503});
const raw=await req.json();const parsed=schema.safeParse(raw);if(!parsed.success)return NextResponse.json({message:'Confira os campos e os termos obrigatórios.'},{status:400});const p=parsed.data;
if(p.category==='profissional'&&(!p.cref?.trim()||!p.crefRegion?.trim()))return NextResponse.json({message:'Informe o número e a região do CREF.'},{status:400});
const existing=await db.select({id:signatories.id,confirmedAt:signatories.confirmedAt}).from(signatories).where(eq(signatories.email,p.email)).limit(1);
if(existing.length&&existing[0].confirmedAt)return NextResponse.json({message:'Este e-mail já possui uma adesão confirmada.'},{status:409});
let id=existing[0]?.id;
if(!id){const added=await db.insert(signatories).values({name:p.name,email:p.email,state:p.state,city:p.city,category:p.category,cref:p.category==='profissional'?p.cref:undefined,crefRegion:p.category==='profissional'?p.crefRegion:undefined,institution:p.institution,semester:p.semester?Number(p.semester):undefined,consentUpdates:p.updates==='true',referredBy:p.ref&&/^[0-9a-f-]{36}$/i.test(p.ref)?p.ref:undefined}).returning({id:signatories.id});id=added[0].id}
const token=randomBytes(32).toString('hex');await db.insert(confirmations).values({signatoryId:id!,tokenHash:createHash('sha256').update(token).digest('hex'),expiresAt:new Date(Date.now()+24*3600000)});
if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM||!process.env.APP_URL)return NextResponse.json({message:'Adesão registrada, mas o envio de confirmação está indisponível. Entre em contato com a organização.'},{status:503});
const url=new URL('/confirmar',process.env.APP_URL);url.searchParams.set('token',token);
const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.EMAIL_FROM,to:[p.email],subject:'Confirme sua adesão — Personal com Direitos',html:`<h2>Confirme sua adesão</h2><p>Para concluir sua participação no Personal com Direitos, acesse este link válido por 24 horas:</p><p><a href="${url.toString()}">Confirmar adesão</a></p><p>Se não solicitou esta mensagem, ignore-a.</p>`})});
if(!response.ok)return NextResponse.json({message:'Não foi possível enviar o e-mail de confirmação. Tente mais tarde.'},{status:502});
return NextResponse.json({message:'Enviamos um link de confirmação para seu e-mail. Verifique também o spam.'});
}catch{return NextResponse.json({message:'Falha ao registrar. Tente novamente.'},{status:500})}}

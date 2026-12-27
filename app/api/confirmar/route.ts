import {NextRequest,NextResponse} from 'next/server';
import {db} from '@/lib/db';
import {confirmations,signatories} from '@/lib/schema';
import {and,eq,gt,isNull} from 'drizzle-orm';
import {createHash} from 'crypto';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 if(!db)return NextResponse.json({message:'Serviço indisponível.'},{status:503});
 try{
  const body=await req.json();
  const token=typeof body.token==='string'?body.token:'';
  if(!/^[a-f0-9]{64}$/.test(token))return NextResponse.json({message:'Link inválido.'},{status:400});
  const hash=createHash('sha256').update(token).digest('hex');
  const result=await db.transaction(async tx=>{
   const [used]=await tx.update(confirmations).set({usedAt:new Date()}).where(
    and(eq(confirmations.tokenHash,hash),isNull(confirmations.usedAt),gt(confirmations.expiresAt,new Date()))
   ).returning({signatoryId:confirmations.signatoryId});
   if(!used)return null;
   const [person]=await tx.update(signatories).set({confirmedAt:new Date()}).where(
    and(eq(signatories.id,used.signatoryId),isNull(signatories.confirmedAt))
   ).returning({id:signatories.id,name:signatories.name});
   return person??null;
  });
  if(!result)return NextResponse.json({message:'Este link já foi usado, expirou ou é inválido.'},{status:400});
  return NextResponse.json({id:result.id,name:result.name});
 }catch{return NextResponse.json({message:'Não foi possível validar o link.'},{status:500})}
}

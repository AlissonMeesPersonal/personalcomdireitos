import ConfirmAdhesion from '@/components/confirm-adhesion';
export default async function Confirm({searchParams}:{searchParams:Promise<{token?:string}>}){
 const {token}=await searchParams;
 return <ConfirmAdhesion token={token??''}/>;
}

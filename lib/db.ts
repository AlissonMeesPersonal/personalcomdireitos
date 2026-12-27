import { drizzle } from 'drizzle-orm/postgres-js'; import postgres from 'postgres';
const url=process.env.DATABASE_URL;
export const db=url?drizzle(postgres(url,{max:5,prepare:false})):null;

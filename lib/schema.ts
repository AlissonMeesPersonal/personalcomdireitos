import { pgTable, uuid, varchar, timestamp, boolean, text, integer, uniqueIndex, index } from 'drizzle-orm/pg-core';
export const signatories = pgTable('signatories',{
 id:uuid('id').primaryKey().defaultRandom(),
 name:varchar('name',{length:180}).notNull(),
 email:varchar('email',{length:320}).notNull(),
 state:varchar('state',{length:2}).notNull(),
 city:varchar('city',{length:130}).notNull(),
 category:varchar('category',{length:20}).notNull(),
 cref:varchar('cref',{length:60}),
 crefRegion:varchar('cref_region',{length:60}),
 institution:varchar('institution',{length:180}),
 semester:integer('semester'),
 version:varchar('manifesto_version',{length:30}).notNull().default('1.0'),
 consentUpdates:boolean('consent_updates').notNull().default(false),
 consentAt:timestamp('consent_at',{withTimezone:true}).notNull().defaultNow(),
 confirmedAt:timestamp('confirmed_at',{withTimezone:true}),
 referredBy:uuid('referred_by'),
 createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow()
}, t=>[uniqueIndex('signatories_email_unique').on(t.email),index('signatories_state_idx').on(t.state)]);
export const confirmations=pgTable('signature_confirmations',{
 id:uuid('id').primaryKey().defaultRandom(),
 signatoryId:uuid('signatory_id').notNull().references(()=>signatories.id),
 tokenHash:varchar('token_hash',{length:64}).notNull().unique(),
 expiresAt:timestamp('expires_at',{withTimezone:true}).notNull(),
 usedAt:timestamp('used_at',{withTimezone:true}),
 createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow()
});
export const proposals=pgTable('proposals',{id:uuid('id').primaryKey().defaultRandom(),number:integer('number').notNull().unique(),title:text('title').notNull(),status:varchar('status',{length:40}).notNull().default('Não protocolada')});
export const manifestoVersions=pgTable('manifesto_versions',{id:uuid('id').primaryKey().defaultRandom(),version:varchar('version',{length:30}).notNull().unique(),content:text('content').notNull(),createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow()});
export const referrals=pgTable('referrals',{id:uuid('id').primaryKey().defaultRandom(),referrerId:uuid('referrer_id').references(()=>signatories.id),referredId:uuid('referred_id').references(()=>signatories.id),createdAt:timestamp('created_at',{withTimezone:true}).defaultNow()});
export const officialSubmissions=pgTable('official_submissions',{id:uuid('id').primaryKey().defaultRandom(),proposalNumber:integer('proposal_number'),body:text('body'),protocol:text('protocol'),createdAt:timestamp('created_at',{withTimezone:true}).defaultNow()});
export const officialResponses=pgTable('official_responses',{id:uuid('id').primaryKey().defaultRandom(),submissionId:uuid('submission_id').references(()=>officialSubmissions.id),body:text('body'),createdAt:timestamp('created_at',{withTimezone:true}).defaultNow()});
export const auditLogs=pgTable('audit_logs',{id:uuid('id').primaryKey().defaultRandom(),action:text('action').notNull(),createdAt:timestamp('created_at',{withTimezone:true}).defaultNow()});
export const privacyRequests=pgTable('privacy_requests',{id:uuid('id').primaryKey().defaultRandom(),email:text('email').notNull(),type:text('type').notNull(),createdAt:timestamp('created_at',{withTimezone:true}).defaultNow()});

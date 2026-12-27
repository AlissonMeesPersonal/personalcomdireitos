# PERSONAL COM DIREITOS

Plataforma independente de mobilização nacional por direitos, valorização e fiscalização na Educação Física.

> Projeto em desenvolvimento. A adesão não suspende anuidades, obrigações legais ou sanções. As propostas requerem avaliação jurídica antes de circulação oficial.

## Desenvolvimento

```bash
npm install
cp .env.example .env.local
npm run dev
```

Configure `DATABASE_URL`, `APP_URL`, `EMAIL_FROM` e `RESEND_API_KEY`. Execute `npm run db:push` para criar tabelas. Para publicar, configure as variáveis na Vercel, aplique migrações e revise juridicamente o manifesto.

O fluxo público previsto: leitura das propostas → cadastro → confirmação por e-mail → adesão confirmada → compartilhamento. Nenhuma adesão pendente integra o contador.

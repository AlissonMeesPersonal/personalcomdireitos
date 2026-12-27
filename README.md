# PERSONAL COM DIREITOS

Movimento nacional **independente** para valorização profissional na Educação Física.

## Rodar localmente

```bash
npm install
cp .env.example .env.local
npm run db:push
npm run dev
```

Preencher `DATABASE_URL` com PostgreSQL Neon e configurar `APP_URL`, `RESEND_API_KEY` e `EMAIL_FROM` com domínio validado na Resend. Configure as mesmas variáveis no projeto Vercel. Para produção, gere e revise migrações versionadas em vez de confiar em push automático.

## Funcionalidades implementadas nesta primeira etapa

- Landing page responsiva escura/verde, cinco reivindicações e manifesto integral.
- Cadastro de profissionais e estudantes com aceites obrigatórios separados.
- Registro de adesão pendente no PostgreSQL, confirmação por e-mail com token aleatório e hash SHA-256, uso único, validade de 24h.
- Contador somente de adesões confirmadas e API de agregações por estado e categoria.
- Compartilhamento por WhatsApp com código de indicação.
- Páginas preliminares de termos e privacidade.

## Ainda não concluído / impedir lançamento até resolver

- Revisão jurídica das cinco reivindicações e documentos públicos.
- Política de privacidade completa, contato do controlador, LGPD e exclusão de dados.
- Proteção antiabuso/rate limiting, CAPTCHA, deduplicação robusta e segurança do compartilhamento.
- Painel admin com autenticação e auditoria, cadastro de protocolos, respostas oficiais, dossiê PDF.
- Mapa do Brasil, dashboards históricos e comprovante eletrônico PDF.
- Rastreio validado de indicações, fluxo para retirar adesão e testes end-to-end.
- Configurar serviço de e-mail e banco antes de receber adesões reais.

**A adesão não suspende anuidades nem protege automaticamente de cobranças ou sanções.** O projeto não é oficial dos conselhos.

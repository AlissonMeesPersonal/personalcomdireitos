# PERSONAL COM DIREITOS
Movimento independente por direitos de profissionais e estudantes de Educação Física.

## Desenvolvimento
```bash
npm install
cp .env.example .env.local
npm run db:push
npm run dev
```
Configure DATABASE_URL, APP_URL, EMAIL_FROM e RESEND_API_KEY na Vercel antes de habilitar adesões.

## Adesão
1. Usuário lê manifesto, aceita termos obrigatórios e preenche dados sem CPF.
2. O servidor valida os campos, aceita somente códigos UF, checa duplicidade e envia um link por e-mail.
3. O link de 24 horas só confirma adesão após clique explícito em CONFIRMAR MINHA ASSINATURA (evita bots verificadores de links).
4. A confirmação utiliza hash de token e operação transacional única. O contador somente inclui registros confirmados.
5. Após confirmação, usuário pode compartilhar um convite, copiar link ou imprimir comprovante.

## Estado de implantação
- Banco Neon criado na região São Paulo e DATABASE_URL configurada na Vercel.
- Páginas principais, adesão, confirmação, contador e compartilhamento implementados.
- Ainda é obrigatório configurar Resend (EMAIL_FROM e RESEND_API_KEY) com domínio validado.
- Antes de divulgação nacional: revisão jurídica, política LGPD completa, identificação e contato do controlador, regras de retenção e retirada de adesão; proteção de tráfego e testes end-to-end.
- Recursos planejados: admin completo, dossiê PDF, mapa estadual, indicações consolidadas e histórico oficial de protocolos.

**Apoiar o movimento não suspende anuidades ou obrigações legais.**

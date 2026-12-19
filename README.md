# Companhia IA

Aplicação de chat com login Supabase, conversas salvas no banco e respostas via Edge Function.

## Recursos
- Cadastro, login e logout.
- Conversas separadas, histórico e arquivamento.
- Mensagens salvas no Supabase.
- Ações entre asteriscos simples exibidas em cinza e itálico.
- Instruções entre chaves tratadas como orientações diretas para a IA na conversa.
- Layout adaptado para celular e computador.

## Publicação
Ative GitHub Pages em Settings > Pages > Deploy from a branch > main > /(root).

## Segurança
O navegador usa somente a chave pública do Supabase. A chave da Groq deve permanecer como segredo GROQ_API_KEY na Edge Function. O serviço depende das cotas do provedor e não é ilimitado.
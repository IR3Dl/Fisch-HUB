# Fisch Hub

Portal independente em português para pesquisar e consultar informações sobre **Fisch**, jogo do Roblox.

## Versão 1
- Página inicial responsiva com identidade visual do Fisch Hub.
- Busca rápida na Fisch Wiki e atalhos para guias.
- 12 categorias: peixes, varas, iscas, barcos, ilhas, mutações, encantamentos, eventos, NPCs, códigos, mecânicas e atualizações.
- Assistente de pesquisa conectado à Edge Function `chat-completion` do Supabase.
- Autenticação Supabase para liberar o assistente.
- Modelos gratuitos via OpenRouter com fallback automático já configurado no backend.
- Histórico local das pesquisas recentes neste navegador.

## Integrações preservadas
- Projeto Supabase: `zdbblwqrsunxcslbdabc`.
- Edge Function: `chat-completion`.
- Segredos e provedores configurados no Supabase permanecem no backend; nenhuma chave secreta é publicada neste repositório.
- As tabelas e os dados existentes do Supabase não foram apagados.

## Publicação
O GitHub Actions publica automaticamente o conteúdo da branch `main` no GitHub Pages.

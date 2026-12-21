# Fisch Hub

Portal independente em português para pesquisar e consultar informações sobre **Fisch**, jogo do Roblox.

## Versão 1
- Página inicial responsiva com identidade visual do Fisch Hub.
- Busca global nos catálogos do Fisch HUB, com pesquisa de continuação na Fischipedia.
- Catálogos e guias de peixes, varas, iscas, barcos, equipamentos, ilhas, mutações, eventos e outras mecânicas.
- Assistente de pesquisa conectado à Edge Function `chat-completion` do Supabase, usando a Fischipedia como fonte principal e verificações externas na web, TikTok e YouTube.
- Autenticação Supabase para liberar o assistente.
- O assistente só apresenta informações como confirmadas quando há evidência coerente nas fontes exigidas; se faltar confirmação, informa a limitação.
- Histórico local das pesquisas recentes neste navegador.

## Integrações preservadas
- Projeto Supabase: `zdbblwqrsunxcslbdabc`.
- Edge Function: `chat-completion`.
- Segredos e provedores configurados no Supabase permanecem no backend; nenhuma chave secreta é publicada neste repositório.
- As tabelas e os dados existentes do Supabase não foram apagados.

## Publicação
O GitHub Actions publica automaticamente o conteúdo da branch `main` no GitHub Pages.

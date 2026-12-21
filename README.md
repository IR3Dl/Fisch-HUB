# Fisch Hub

Portal independente em português para pesquisar e consultar informações sobre **Fisch**, jogo do Roblox.

## Versão 1
- Página inicial responsiva com identidade visual do Fisch Hub.
- Busca global em todos os catálogos e ferramentas do Fisch HUB, com opções selecionáveis para nomes ambíguos e variantes.
- A busca prioriza os dados locais; quando não encontra uma correspondência, oferece a pesquisa correspondente na Fischipedia.
- Catálogos e guias de peixes, varas, iscas, barcos, equipamentos, ilhas, mutações, eventos e outras mecânicas.
- Assistente de pesquisa conectado à Edge Function `chat-completion` do Supabase. A IA consulta primeiro os resultados locais do Fisch HUB e usa a Fischipedia como fallback quando o conteúdo não está no site.
- Autenticação Supabase para liberar o assistente.
- O assistente recebe as correspondências locais e apresenta opções antes de navegar, evitando abrir automaticamente o primeiro resultado quando há nomes parecidos.
- Histórico local das pesquisas recentes neste navegador.
- Player musical compacto e fixo no topo, com reprodução aleatória e controles de faixa.

## Integrações preservadas
- Projeto Supabase: `zdbblwqrsunxcslbdabc`.
- Edge Function: `chat-completion`.
- Segredos e provedores configurados no Supabase permanecem no backend; nenhuma chave secreta é publicada neste repositório.
- As tabelas e os dados existentes do Supabase não foram apagados.

## Publicação
O GitHub Actions publica automaticamente o conteúdo da branch `main` no GitHub Pages.

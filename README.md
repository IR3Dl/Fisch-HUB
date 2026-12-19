# Companhia IA

Aplicação web de conversas com personagens de IA, autenticação, histórico persistente e perfis individuais por conversa.

## Recursos

- Cadastro, login e logout com Supabase Auth.
- Conversas independentes, histórico salvo e arquivamento.
- Perfis de personagens com nome, aparência, personalidade, história, estilo de fala, comportamento, categorias e avatar.
- Modelos rápidos e possibilidade de usar um perfil salvo como base para criar outro sem sobrescrever o original.
- Instruções entre chaves, como `{mude o tom da personagem}`, tratadas como orientações para a conversa.
- Ações de roleplay entre dois asteriscos exibidas em itálico e cinza.
- Interface responsiva para celular e computador.

## Tecnologias

- HTML, CSS e JavaScript.
- Supabase Auth e Postgres com Row Level Security.
- Supabase Edge Functions.
- Groq API, chamada somente pelo backend.

## Publicação

O site é publicado pelo GitHub Actions em GitHub Pages.

1. Em **Settings → Pages**, mantenha **Source: GitHub Actions**.
2. Envie alterações para a branch `main`.
3. Acompanhe a publicação na aba **Actions**, no workflow **Deploy Companhia IA to GitHub Pages**.

Site: https://ir3dl.github.io/Ia-sem-filtro-/

## Configuração do Supabase

O navegador utiliza apenas a URL do projeto e a chave pública (publishable key). A chave da Groq deve ficar exclusivamente nos secrets da Edge Function com o nome `GROQ_API_KEY`.

A função `chat-completion` exige JWT válido, valida as mensagens recebidas, limita o tamanho do histórico e aplica timeout à chamada do provedor.

## Segurança e limites

- As tabelas de dados pessoais usam Row Level Security e políticas de propriedade por usuário.
- Nunca coloque `service_role`, chaves secretas do Supabase ou `GROQ_API_KEY` no código público.
- A chave pública do Supabase pode aparecer no navegador; ela não substitui as políticas RLS.
- O uso depende dos limites, disponibilidade e políticas do provedor de IA. A aplicação não promete uso ilimitado nem remove as regras do modelo.
- Imagens de perfil são carregadas a partir de URLs HTTP(S) informadas pelo usuário.

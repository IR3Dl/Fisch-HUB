# Companhia IA

Aplicação web de conversas com personagens de IA, autenticação, histórico persistente e perfis individuais por conversa.

## Recursos

- Cadastro, login e logout com Supabase Auth.
- Conversas independentes, histórico salvo, arquivamento e memória por conversa.
- Perfis de personagens com aparência, personalidade, história, jeito de falar, comportamento, categorias e avatar.
- Reutilização de personagens salvas sem sobrescrever o perfil original.
- Instruções entre chaves, como `{mude o tom da personagem}`, tratadas como orientações para a conversa.
- Alternância entre versões de respostas, regeneração e exclusão de mensagens.
- Interface responsiva para celular e computador.
- IA principal executada localmente no aparelho por `llama.cpp` no Termux (Qwen3 4B Q4_K_M), com histórico persistido no Supabase.
- Página de teste `local-ai.html` para verificar `/health` e a chamada real de geração do servidor local.

## Tecnologias

- HTML, CSS e JavaScript.
- Supabase Auth e Postgres com Row Level Security.
- Supabase Edge Functions.
- OpenRouter, chamado exclusivamente pelo backend.
- `llama.cpp` para geração local via Termux no Android.

## Publicação

O site é publicado pelo GitHub Actions em GitHub Pages.

1. Em **Settings → Pages**, mantenha **Source: GitHub Actions**.
2. Envie alterações para a branch `main`.
3. Acompanhe a aba **Actions**, no workflow **Deploy Companhia IA to GitHub Pages**.

Site: https://ir3dl.github.io/Ia-sem-filtro-/

## Configuração do Supabase

O navegador utiliza apenas a URL do projeto e a chave pública (publishable key). A chave do OpenRouter deve ficar exclusivamente nos secrets da Edge Function com o nome `OPENROUTER_API_KEY`.

A função `chat-completion` exige JWT válido, verifica a identidade do usuário, valida as mensagens recebidas, limita o tamanho do histórico e aplica timeout às chamadas do provedor.

## Modos de IA e limites

- **Chat principal:** envia as mensagens ao Qwen3 4B Q4_K_M executado pelo `llama-server` no Termux do próprio aparelho. O servidor local precisa estar aberto para gerar respostas. O histórico, as personagens e as memórias por conversa ficam no Supabase.
- **Preenchimento automático de fichas e resumo de memória:** usam a Edge Function do Supabase com modelos gratuitos do OpenRouter. A disponibilidade e a velocidade desses modelos podem mudar.
- **Página `local-ai.html`:** oferece um chat de teste separado, com histórico local no navegador. O botão de conexão verifica tanto `/health` quanto um POST real de geração, para não confundir servidor ativo com geração funcionando.

## Segurança

- As tabelas de dados pessoais devem manter Row Level Security e políticas de propriedade por usuário.
- Nunca coloque `service_role`, chaves secretas do Supabase ou `OPENROUTER_API_KEY` no código público.
- A chave pública do Supabase pode aparecer no navegador; ela não substitui as políticas RLS.
- Imagens de perfil aceitam URLs HTTP(S); prefira HTTPS.


## Servidor local sob demanda

O Qwen pode ser iniciado e encerrado pelo painel `local-ai.html` usando `termux-controller.py`. Consulte a seção “Configuração inicial no Termux” nessa página para instalar o controlador.

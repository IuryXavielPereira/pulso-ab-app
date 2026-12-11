# Painel A/B, Next + React
Para rodar: npm ci, npm run build e npm start (127.0.0.1:5293). Em desenvolvimento: npm run dev.

## Padrão Marca
- app/page.jsx monta o fluxo e coordena o estado da página.
- components/ tem os blocos de interface, com o CSS de cada um na pasta correspondente.
- domain/experiment.js reúne os dados, o snippet e o exemplo de JavaScript.
- services/config-api.js isola as chamadas HTTP do painel.
- app/api/config/route.js e app/variante.js/route.js continuam atendendo o painel e o site de teste.
- public/loader.js é o arquivo instalado no head da Home do outro projeto.
- data/ab-config.json guarda a configuração local fora da pasta public.

A Home de teste continua na porta 5291. A divisão de tráfego é local, sem tracking ou publicação.
## Testes A/B
Crie um teste, ajuste a divisão de tráfego e salve. Um teste novo começa desativado em 50/50.
Uma variante vazia mantém a página original. Só um teste ativo por URL exata.
O loader consulta /api/experimento e sorteia no navegador. A letra é guardada localmente, sem tracking de resultados.
Os testes são salvos em data/experimentos.json. A configuração de uma única variante é importada como B com 100%, sem sobrescrever o arquivo anterior.

## Prévia por link
Os botões de A e B criam uma cópia imutável do código salvo, válida por 24 horas.
O loader detecta a prévia no fragmento da URL. A prévia não passa pelo sorteio nem altera a escolha armazenada.
Os links deste protótipo só abrem no mesmo computador. Não foram publicados.

# Pulso A/B | Relatório por CSV

Protótipo de análise de experimentos A/B. Importe contagens agregadas para controle e variante, compare a conversão observada e gere um resumo para apresentar. O arquivo é lido no próprio navegador e não é enviado a um servidor.

[Experimentação ao vivo com o Pulso](https://project-6hn9g.vercel.app/experimento) · [Portfólio](https://iuryxavielpereira.github.io/portfolio-iury/)

Este repositório contém o **relatório por CSV**. O link da experimentação abre uma demonstração separada que sorteia uma variante e mostra a exposição e a conversão na própria sessão.

## O que o relatório mostra

- Total de usuários e conversões do controle A e da variante B.
- Taxa por variante, diferença em pontos percentuais e variação relativa (lift).
- Gráfico comparativo e resumo que pode ser copiado. O botão de PDF abre a impressão do navegador; para exportar, escolha **Salvar como PDF**.
- CSV de exemplo baixável. O exemplo é fictício e mede clique, não venda.

## Como foi construído

Sem framework, dependências, banco ou servidor de aplicação. `index.html` reúne o formulário, o relatório e os estilos de tela e impressão. `app.js` valida o CSV, calcula as métricas e atualiza a página. O navegador lê o arquivo local, e o JavaScript usa formatação de números em português do Brasil.

A taxa de cada variante é conversões divididas por usuários. A diferença é B menos A. O lift é a diferença dividida pela taxa de A; quando A tem taxa zero, o relatório mostra **N/D**.

## Como rodar

```sh
git clone https://github.com/IuryXavielPereira/pulso-ab-app.git
cd pulso-ab-app
```

Abra `index.html` em um navegador. Não é preciso instalar Node.js nem compilar. Se a cópia pela área de transferência for bloqueada ao abrir um arquivo local, selecione o resumo manualmente ou sirva os arquivos em localhost, por exemplo, com `python -m http.server 8000` e abra `http://localhost:8000`.

## Formato do CSV

```csv
variante,usuarios,conversoes
A,10000,400
B,10000,460
```

O arquivo aceita vírgula ou ponto e vírgula, com um cabeçalho e uma linha por variante. Use inteiros sem separadores de milhar, usuários maiores que zero e conversões entre zero e o total de usuários. O limite é de 100 KB. Se um arquivo for inválido, o último relatório válido continua visível.

## Limites

O relatório descreve a amostra, não calcula significância estatística, não verifica a qualidade da divisão de tráfego e não recomenda um vencedor. Este protótipo não instala testes, não distribui visitantes entre variantes e não registra conversões.

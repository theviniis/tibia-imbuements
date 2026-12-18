# Tibia Imbuements

Calculadora de custos para Basic, Intricate e Powerful. Adicione os imbuements desejados, informe o preço em gp por Gold Token e por ingrediente e compare o custo de comprar ingredientes com os pacotes da Yana. O orçamento é salvo no navegador.

Pedidos e preços são salvos automaticamente no navegador. Linhas cujo imbuement saiu do catálogo permanecem no orçamento e voltam ao cálculo se o imbuement reaparecer.

## Desenvolvimento

```sh
npm ci
npm run dev
```

`npm test` verifica o scraper, os cálculos e o formato dos backups. `npm run build`, `npm run lint` e `npm run format:check` verificam a aplicação.

## Atualizar o catálogo

`npm run scrape:imbuements` lê as páginas de [Imbuements](https://www.tibiawiki.com.br/wiki/Imbuements), [Yana](https://www.tibiawiki.com.br/wiki/Yana) e [Gold Token](https://www.tibiawiki.com.br/wiki/Gold_Token). A home usa o catálogo gerado em `src/data/imbuements.json` e os sprites em `public/sprites`. Uma coleta inválida preserva o catálogo anterior.

Se a wiki restringir o acesso, use uma cópia local das três páginas como `Imbuements.html`, `Yana.html` e `Gold_Token.html` e coloque os respectivos sprites na subpasta `sprites`, com o nome do arquivo indicado na URL de cada imagem.

```sh
node scripts/scrape-imbuements.mjs --html-dir ./paginas-salvas
```

O catálogo inicial foi gerado a partir do [TibiaGG](https://tibia.gg/en/articles/imbuing) porque a Tibia Wiki retornou HTTP 403 neste ambiente. Para reproduzir esse catálogo, execute `node scripts/scrape-imbuements.mjs --seed-tibiagg`. Os sprites são do Tibia e as taxas de aplicação seguem os [valores publicados pela CipSoft](https://www.tibia.com/news/?id=8396&subtopic=newsarchive).

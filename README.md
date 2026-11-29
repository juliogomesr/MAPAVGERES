# Mapa Interativo — V GERES

Site estático (React + Vite + Leaflet), sem servidor.

## Publicar no GitHub Pages
1. Crie um repositório e envie todo o conteúdo desta pasta para a branch `main`.
2. Settings → Pages → Source: **GitHub Actions**.
3. A cada envio e **todo dia às 6h** o workflow `.github/workflows/deploy.yml` baixa os dados do DigiSUS e republica o site.
   Para atualizar na hora: aba Actions → "Publicar no GitHub Pages" → Run workflow.

## Dados automáticos
- `scripts/fetch-digisus.mjs`: baixa a situação dos instrumentos de gestão (PMS, PAS, RDQA, RAG) no DigiSUS para a tabela da Visão Geral.
  Se o DigiSUS estiver fora do ar, o site mantém os últimos dados válidos.
- Demais indicadores (`src/data/municipios.ts`) continuam vindo do diagnóstico situacional e são editados manualmente.

## Produções dos residentes
Veja `content/producoes/COMO-ADICIONAR.md`. Textos, fotos e arquivos ficam em pastas do repositório; não há banco de dados.

## Rodar no computador
    npm install
    npm run dev
    npm run build   # gera dist/

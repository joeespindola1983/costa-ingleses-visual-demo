# Costa dos Ingleses · Demo visual

Protótipo React para o cliente avaliar a linguagem visual, a navegação entre blocos e a relação entre estadias e experiências. Funciona como site estático, separado do Atrium.

## Apresentação ao cliente

1. Abra a capa e percorra **O lugar**, **Estadias**, **Experiências** e **Mapa**.
2. Em **Estadias**, abra um apartamento e percorra as fotos. Pergunte quais informações fariam diferença na primeira tela.
3. No **Mapa**, selecione um ponto. No celular, toque na faixa do mapa para retornar.
4. Abra **Consultar datas** para mostrar a busca. Anote o que o cliente manteria, mudaria ou acrescentaria em cada área.

## Conteúdo

- `src/data/estadias.json` reúne os sete registros do catálogo anterior, com capas, capacidade, valores de demonstração e fotos por ambiente. Parte dos registros reutiliza imagens de outros exemplos.
- `public/media/estadias/` contém as imagens WebP do catálogo. A galeria usa os arquivos locais.
- `src/data/parceiros.json` reúne os parceiros e categorias ilustrativos. A disponibilidade, as relações de proximidade e os pontos no mapa são demonstrativos.

## Executar e publicar

Requer Node.js 22.12 ou superior.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

O Render publica `dist/` conforme o `render.yaml`. As rotas usam hash. O demo não faz reservas nem recebe pagamentos.

[Publicar no Render](https://render.com/deploy?repo=https://github.com/joeespindola1983/costa-ingleses-visual-demo)

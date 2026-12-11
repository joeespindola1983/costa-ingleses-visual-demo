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

## Laboratório de design

Abra **Configuração de design** no rodapé ou vá a `#/configuracao`. O laboratório parte do visual original e organiza os controles em Tema, Átomos, Moléculas, Organismos e Templates. A prévia renderiza as páginas e os componentes do próprio demo em tamanhos de desktop e celular. **Ver o site** aplica as mudanças à navegação na mesma aba. Use **Restaurar visual inicial** para recomeçar. Recarregar a aba também restaura o preset.

Os tokens, átomos, moléculas, organismos compartilhados e templates ficam em `src/design-system/`. As páginas e os módulos do catálogo continuam usando esses componentes na navegação principal.

Em **Templates → Home**, arraste os blocos pela alça ou use as setas para mudar a ordem. A nova montagem aparece na prévia e em **Ver o site** na mesma aba. O preset repõe a ordem original.

Clique em **Capa** na lista ou em **Editar capa** na prévia para ajustar a foto ou o vídeo, o título, o subtítulo e o botão. O arquivo local pode ter até 12 MB. Para mídias maiores, use uma URL HTTPS direta do arquivo.

**Exportar JSON** baixa os tokens, a ordem dos blocos e a configuração da capa. As mídias locais vão dentro do JSON. As mídias externas mantêm o link. **Importar JSON** restaura o conjunto na aba atual. Arquivos da versão anterior mantêm a ordem, com todos os blocos visíveis.

Ao buscar estadias, o formulário se recolhe num resumo de datas, hóspedes e filtros. **Editar busca** reabre os campos.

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

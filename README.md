# FOOD — Landing Page

Landing page para um fast-food fictício, com estética "GTA Vice City" (neon sunset) misturada a um visual minimalista. Site estático, mobile-first, feito em HTML/CSS/JS puro (sem frameworks ou build tools).

## Funcionalidades

- Cenário de fundo animado (pôr do sol, skyline em parallax, oceano)
- Hambúrguer 3D com efeito de tilt (segue o mouse no desktop e o giroscópio no mobile)
- Seção de menu com cardápio e preços
- Contadores animados (tempo médio de entrega, avaliações, pedidos)
- Botões "Adicionar" que montam e enviam o pedido diretamente pelo WhatsApp
- Animações de "reveal on scroll" via `IntersectionObserver`
- Respeita `prefers-reduced-motion`

## Stack

- HTML5 + CSS3 (custom properties, sem pré-processador)
- JavaScript vanilla (ES6+, IIFE, sem dependências)
- Fonte Inter via Google Fonts

## Estrutura

```
index.html     # marcação e seções da página
styles.css     # design tokens, layout e animações
script.js      # comportamento (parallax, tilt, reveal, contadores, WhatsApp)
index.js       # placeholder de entrada (não usado pela página)
package.json   # metadados do projeto
```

## Como rodar

Basta abrir o `index.html` em um navegador, ou servir a pasta com qualquer servidor estático:

```bash
npx serve .
```

## Contato / pedidos

O botão "Fazer Pedido" e os botões "Adicionar" do menu abrem uma conversa no WhatsApp com a mensagem do pedido já preenchida.

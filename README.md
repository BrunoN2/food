# FOOD — Landing Page

Landing page para um fast-food fictício, com estética "GTA Vice City" (neon sunset) misturada a um visual minimalista. Site estático, mobile-first, feito em HTML/CSS/JS puro (sem frameworks ou build tools).

## Funcionalidades

- Vídeo de fundo no hero, com parallax ao rolar a página
- Faixa neon animada (ticker) com destaques do restaurante
- Seção de menu com cardápio, preços e novos itens (French fries, Açaí com Guaraná)
- Carrinho de pedidos: adiciona/remove itens, mantém o estado no `localStorage` e soma o total automaticamente
- Envio do pedido consolidado direto pelo WhatsApp, com todos os itens e o total
- Contadores animados (tempo médio de entrega, avaliações, pedidos)
- Animações de "reveal on scroll" via `IntersectionObserver`
- Respeita `prefers-reduced-motion`

## Stack

- HTML5 + CSS3 (custom properties, sem pré-processador)
- JavaScript vanilla (ES6+, IIFE, sem dependências)
- Fontes Inter e Anton via Google Fonts

## Estrutura

```
index.html      # marcação e seções da página
styles.css      # design tokens, layout e animações
script.js       # comportamento (parallax, carrinho, reveal, contadores, WhatsApp)
hero-video.mp4  # vídeo de fundo do hero
```

## Como rodar

Basta abrir o `index.html` em um navegador, ou servir a pasta com qualquer servidor estático:

```bash
npx serve .
```

## Contato / pedidos

O botão flutuante do carrinho (🛒) permite montar o pedido com vários itens do menu. Ao clicar em "Enviar pedido no WhatsApp", uma conversa é aberta com a mensagem do pedido (itens + total) já preenchida.

## Relatório de atualizações

**Commit:** `Hero com vídeo, carrinho de pedidos e novos itens no menu`

- **Hero renovado**: o hambúrguer 3D com efeito de tilt foi substituído por um vídeo de fundo (`hero-video.mp4`) com parallax, selo "Feito na hora, na chapa", prova social (nota 4,9 e tempo médio de entrega) e novo botão de CTA em destaque.
- **Faixa neon (ticker)**: nova seção com texto animado em loop destacando diferenciais do restaurante (entrega rápida, horário de funcionamento, chapa quente).
- **Novos itens no menu**: "French fries" (antes "Fritas Sunset") e o novo item "Açaí com Guaraná", com ilustração em SVG.
- **Carrinho de pedidos completo**: substituiu o fluxo de pedido item a item pelo WhatsApp por um carrinho com botão flutuante, drawer lateral, controle de quantidade por item, persistência em `localStorage` e envio de um único pedido consolidado (itens + total) pelo WhatsApp.
- **Limpeza do projeto**: remoção de `index.js` e `package.json`, que não eram utilizados pela página estática.

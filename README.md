# Plano Alimentar (PWA)

App de página única para seguir o plano alimentar sem rolar a lista inteira de opções.

- Sorteia **uma** opção por categoria, uma vez por dia, e trava a escolha (recarregar não muda nada).
- Mostra sempre qual é a **refeição de agora** numa barra fixa no topo, com botão "Ir".
- Toque numa opção para trocar; 🎲 re-sorteia a categoria, a refeição ou o dia inteiro.
- Marque cada refeição como feita — a barra de progresso mostra `3/7`.
- Vira o dia sozinho à meia-noite: novas escolhas, marcações zeradas.
- Funciona offline e instala na tela inicial do celular.

Sem dependências, sem build, sem servidor. Só arquivos estáticos.

## Rodar localmente

Os módulos ES precisam de um servidor — abrir o `index.html` direto pelo `file://` não funciona.

```bash
python -m http.server 8123
```

Depois abra <http://localhost:8123>.

Relógio simulado para teste: <http://localhost:8123/?now=2026-08-24T13:00>

## Testes

```bash
node src/tests.js
```

Ou abra <http://localhost:8123/tests.html> no navegador. São 35 testes das funções puras
(sorteio, relógio, estado, tolerância a storage quebrado).

## Publicar de graça no GitHub Pages

```bash
gh repo create diet-plan --public --source=. --push
```

Sem o `gh`: crie o repositório em github.com e rode

```bash
git remote add origin https://github.com/SEU-USUARIO/diet-plan.git && git push -u origin main
```

Depois, no repositório: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.

Em um ou dois minutos o app fica em `https://SEU-USUARIO.github.io/diet-plan/`.
No celular: abrir o link → menu do navegador → *Adicionar à tela inicial*.

O Pages gratuito exige repositório público. Se preferir manter privado, o Cloudflare Pages
e o Netlify hospedam os mesmos arquivos de graça a partir de um repositório privado —
nenhuma mudança de código é necessária.

## Lembretes (limitação real)

O botão 🔔 pede permissão e agenda um aviso para cada refeição restante do dia.
Isso só vale **enquanto o app está aberto ou recém-usado em segundo plano**.

Não existe forma gratuita e sem servidor de garantir uma notificação horas depois de
fechar o app: a API de Notification Triggers nunca foi lançada e push em segundo plano
exige um servidor de push. Para um alarme fixo todo dia às 07:00, o despertador do
celular continua sendo o caminho confiável.

Como compensação, ao abrir o app o topo avisa se a refeição atual já passou sem ser marcada.

## Estrutura

| Arquivo | Papel |
|---|---|
| `src/data.js` | O plano em forma de dados (refeição → variantes → categorias → opções), transcrito do PDF "Plano Setembro" (15/09/2026) |
| `src/model.js` | Consultas puras sobre esses dados |
| `src/picker.js` | Sorteio (o gerador aleatório entra por parâmetro, então dá para testar) |
| `src/schedule.js` | Qual refeição é a de agora, dado um relógio |
| `src/state.js` | Estado do dia, localStorage, virada de dia |
| `src/ui.js` | Renderização e eventos |
| `src/notify.js` | Lembretes |
| `src/main.js` | Boot e ligação das peças |
| `sw.js` | Offline e exibição das notificações |
| `gemini-code-1787141857687.html` | Plano anterior, mantido só como histórico |

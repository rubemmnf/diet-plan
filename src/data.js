// Plano alimentar, transcrito de gemini-code-1787141857687.html.
// Estrutura: refeição -> variantes -> categorias -> opções.
// `fixed` = itens que sempre aparecem e nunca entram no sorteio.

export const ADJUSTMENTS = Object.freeze([
  'Salada de frutas: porção média calculada em 130g (aprox. 1 xícara pequena ou 4 colheres de sopa), baseada na média das frutas do plano.',
  'Fibras: o Psyllium é a fonte de fibras, em substituição ao mix de linhaça/chia.',
  'Vegetais: a salada de folhas foi substituída por repolho, tomate, brócolis e outros legumes da sua lista, mantendo as proporções do plano.',
]);

const SALADA_FRUTAS = { id: 'salada-frutas', name: 'Salada de frutas', qty: 'Aprox. 130g (4 colheres de sopa)' };
const MACA = { id: 'maca', name: 'Maçã Fuji', qty: '1 unidade pequena (90g)' };
const BANANA = { id: 'banana', name: 'Banana prata', qty: '1 unidade média (65g)' };
const TANGERINA = { id: 'tangerina', name: 'Tangerina poncã', qty: '1 unidade média (135g)' };
const UVA = { id: 'uva', name: 'Uva Rubi ou Itália', qty: '15 unidades (120g)' };
const MORANGO = { id: 'morango', name: 'Morango', qty: '10 unidades (200g)' };

const PAO_FRANCES = { id: 'pao-frances', name: 'Pão francês', qty: '1 unidade (25g)' };
const PAO_ARTESANO = { id: 'pao-artesano', name: 'Pão artesano (forma tradicional)', qty: '1 fatia (25g)' };
const OVO = { id: 'ovo', name: 'Ovo de galinha frito/mexido', qty: '2 unidades médias (100g)' };
const FRANGO_DESFIADO = { id: 'frango-desfiado', name: 'Peito de frango desfiado', qty: '2 colheres de sopa cheias (50g)' };

export const MEALS = Object.freeze([
  {
    id: 'cafe',
    time: '07:00',
    name: 'Café da manhã',
    emoji: '☕',
    variants: [
      {
        id: 'default',
        label: null,
        fixed: ['Adição: Psyllium'],
        categories: [
          {
            id: 'bebida',
            label: 'Escolha 1 bebida',
            pick: 1,
            options: [
              { id: 'leite', name: 'Leite desnatado UHT', qty: '1 copo americano duplo (240ml)' },
            ],
          },
          {
            id: 'proteina',
            label: 'Escolha 1 proteína',
            pick: 1,
            options: [
              OVO,
              { id: 'queijo-minas', name: 'Queijo minas frescal', qty: '2 fatias pequenas (40g)' },
              FRANGO_DESFIADO,
              { id: 'creme-ricota', name: 'Creme de ricota', qty: '3 colheres de sopa (60g)' },
            ],
          },
          {
            id: 'carboidrato',
            label: 'Escolha 1 carboidrato',
            pick: 1,
            options: [
              PAO_FRANCES,
              PAO_ARTESANO,
              { id: 'aveia', name: 'Aveia em flocos', qty: '3 colheres de sopa rasas (21g)' },
            ],
          },
          {
            id: 'fruta',
            label: 'Escolha 1 fruta',
            pick: 1,
            options: [SALADA_FRUTAS, MACA, BANANA, TANGERINA, UVA, MORANGO],
          },
        ],
      },
    ],
  },

  {
    id: 'lanche-manha',
    time: '10:00',
    name: 'Lanche da manhã',
    emoji: '🍎',
    variants: [
      {
        id: 'default',
        label: null,
        fixed: ['Adição: Psyllium'],
        categories: [
          {
            id: 'fruta',
            label: 'Escolha 1 fruta',
            pick: 1,
            options: [SALADA_FRUTAS, BANANA, MACA, TANGERINA, UVA],
          },
          {
            id: 'castanhas',
            label: 'Sementes/castanhas',
            pick: 1,
            options: [
              { id: 'castanha-para', name: 'Castanha-do-Brasil/Pará crua', qty: '4 unidades (16g)' },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'almoco',
    time: '12:30',
    name: 'Almoço',
    emoji: '🍽️',
    variants: [
      {
        id: 'default',
        label: null,
        note: 'Regra: 50% vegetais, 25% proteína, 25% carboidrato.',
        fixed: [],
        categories: [
          {
            id: 'vegetais',
            label: 'Vegetais (escolha e misture)',
            pick: 2,
            options: [
              { id: 'repolho', name: 'Repolho branco cru', qty: '4 colheres de sopa cheias (40g)' },
              { id: 'tomate', name: 'Tomate salada', qty: '3 fatias grandes (90g) a 6 fatias grandes (180g)' },
              { id: 'brocolis', name: 'Brócolis cozido', qty: '2 ramos médios (120g) a 4 ramos médios (240g)' },
              { id: 'vagem', name: 'Vagem cozida', qty: '4 colheres de sopa cheias (80g) a 8 colheres de sopa cheias (160g)' },
              { id: 'berinjela', name: 'Berinjela cozida', qty: '1 colher de arroz cheia (75g)' },
              { id: 'beterraba', name: 'Beterraba', qty: 'Crua: 2 colheres de sopa rasas (32g) ou cozida: 3 colheres de sopa cheias (60g)' },
              { id: 'abobrinha', name: 'Abobrinha italiana cozida/refogada', qty: '2 colheres de arroz cheias (140g)' },
            ],
          },
          {
            id: 'proteina',
            label: 'Escolha 1 proteína',
            pick: 1,
            options: [
              { id: 'peixe', name: 'Peixe (filé de tilápia/pescada cozido)', qty: '2 filés médios (120g)' },
              { id: 'frango-grelhado', name: 'Frango (filé grelhado)', qty: '2 bifes pequenos (100g)' },
              { id: 'carne', name: 'Carne (alcatra/maminha sem gordura)', qty: '1 bife médio (100g a 110g)' },
              OVO,
            ],
          },
          {
            id: 'carboidrato',
            label: 'Escolha 1 carboidrato',
            pick: 1,
            options: [
              { id: 'batata', name: 'Batata inglesa cozida', qty: '4 colheres de sopa cheias (100g)' },
              { id: 'macaxeira', name: 'Macaxeira (mandioca/aipim cozido)', qty: '2 colheres de sopa rasas (50g)' },
              { id: 'macarrao', name: 'Macarrão integral cozido', qty: '2 colheres de arroz rasas (50g)' },
              { id: 'arroz', name: 'Arroz branco cozido', qty: '2 colheres de sopa cheias (50g)' },
            ],
          },
          {
            id: 'leguminosa',
            label: 'Escolha 1 leguminosa',
            pick: 1,
            options: [
              { id: 'feijao', name: 'Feijão branco/carioca/preto cozido', qty: '2 colheres de arroz cheias (70g)' },
              { id: 'lentilha', name: 'Lentilha cozida', qty: '2 colheres de arroz cheias (70g)' },
              { id: 'grao-de-bico', name: 'Grão de bico cozido', qty: '2 colheres de arroz cheias (90g)' },
              { id: 'ervilha', name: 'Ervilha em vagem cozida', qty: '6 colheres de sopa cheias (180g)' },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'lanche-tarde-1',
    time: '14:30',
    name: 'Lanche da tarde 1',
    emoji: '🥛',
    variants: [
      {
        id: 'iogurte',
        label: 'Opção 1 (iogurte + fruta)',
        fixed: ['Iogurte natural desnatado: 1 unidade (170ml)'],
        categories: [
          {
            id: 'acompanhamento',
            label: 'Escolha 1 acompanhamento',
            pick: 1,
            options: [SALADA_FRUTAS, BANANA, UVA, MORANGO],
          },
          {
            id: 'fibras',
            label: 'Escolha 1 fibra',
            pick: 1,
            options: [
              { id: 'aveia', name: 'Aveia em flocos', qty: '1 colher de sopa (10g)' },
              { id: 'psyllium', name: 'Psyllium', qty: 'Dose habitual' },
            ],
          },
        ],
      },
      {
        id: 'whey',
        label: 'Opção 2 (prática)',
        fixed: [
          'Whey protein concentrado/isolado: 1 medidor (30g)',
          'Leite desnatado: 1 copo médio (200ml)',
        ],
        categories: [
          {
            id: 'fruta',
            label: 'Escolha 1 fruta',
            pick: 1,
            options: [BANANA, SALADA_FRUTAS],
          },
        ],
      },
    ],
  },

  {
    id: 'lanche-tarde-2',
    time: '17:00',
    name: 'Lanche da tarde 2',
    emoji: '🥗',
    variants: [
      {
        id: 'default',
        label: null,
        fixed: ['Acompanhamento: tomate, repolho ou legumes da sua escolha (substituindo a porção de 50g de folhas).'],
        categories: [
          {
            id: 'proteina',
            label: 'Escolha 1 proteína',
            pick: 1,
            options: [
              OVO,
              FRANGO_DESFIADO,
              { id: 'carne-moida-acem', name: 'Carne moída (acém cozido)', qty: '2 colheres de sopa cheias (55g)' },
              { id: 'sardinha', name: 'Sardinha em conserva no óleo', qty: '4 colheres de sopa (60g)' },
            ],
          },
          {
            id: 'carboidrato',
            label: 'Escolha 1 carboidrato',
            pick: 1,
            options: [PAO_FRANCES, PAO_ARTESANO],
          },
        ],
      },
    ],
  },

  {
    id: 'jantar',
    time: '19:00',
    name: 'Jantar',
    emoji: '🌙',
    variants: [
      {
        id: 'default',
        label: null,
        note: 'Prioridade: digestão leve.',
        fixed: [],
        categories: [
          {
            id: 'vegetais',
            label: 'Vegetais (escolha e misture)',
            pick: 2,
            options: [
              { id: 'abobrinha', name: 'Abobrinha italiana refogada', qty: '4 colheres de arroz cheias (280g)' },
              { id: 'brocolis', name: 'Brócolis cozido', qty: '4 ramos médios (240g)' },
              { id: 'vagem', name: 'Vagem cozida', qty: '8 colheres de sopa cheias (160g)' },
              { id: 'tomate-repolho', name: 'Tomate ou repolho', qty: 'A gosto (substituindo folhas)' },
            ],
          },
          {
            id: 'proteina',
            label: 'Escolha 1 proteína',
            pick: 1,
            options: [
              { id: 'frango-sobrecoxa', name: 'Frango (sobrecoxa sem pele/filé)', qty: '2 unidades pequenas (100g)' },
              { id: 'carne-moida-patinho', name: 'Carne moída (patinho refogado / hambúrguer magro)', qty: '4 colheres de sopa cheias (100g)' },
              { id: 'sardinha', name: 'Sardinha em conserva no óleo', qty: '6 colheres de sopa (120g)' },
              { id: 'peixe', name: 'Peixe (filé de tilápia cozido)', qty: '2 filés médios (120g)' },
            ],
          },
          {
            id: 'carboidrato',
            label: 'Escolha 1 carboidrato',
            pick: 1,
            options: [
              { id: 'macaxeira', name: 'Macaxeira (mandioca/aipim cozido)', qty: '1 colher de sopa rasa (25g)' },
              { id: 'macarrao', name: 'Macarrão integral cozido', qty: '1 colher de arroz rasa (25g)' },
              { id: 'batata', name: 'Batata inglesa cozida', qty: '2 colheres de sopa cheias (60g)' },
            ],
          },
        ],
      },
    ],
  },
]);

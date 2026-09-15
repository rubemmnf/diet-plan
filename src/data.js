// Plano alimentar "Plano Setembro" (prescrito em 15/09/2026), transcrito do PDF da nutricionista,
// com os ajustes práticos listados em ADJUSTMENTS.
// Estrutura: refeição -> variantes -> categorias -> opções.
// `fixed` = itens que sempre aparecem e nunca entram no sorteio.

export const ADJUSTMENTS = Object.freeze([
  'Salada de frutas: porção média calculada em 130g (aprox. 1 xícara pequena ou 4 colheres de sopa), baseada na média das frutas do plano.',
  'Fibras: o Psyllium é a fonte de fibras, em substituição ao mix de linhaça/chia.',
  'Vegetais: a salada de folhas do almoço e do jantar foi substituída por repolho ou tomate.',
  'Leite: desnatado UHT no lugar do leite integral sem lactose.',
  'Pão artesano (forma tradicional) entra como opção extra de carboidrato no café da manhã.',
]);

const SALADA_FRUTAS = { id: 'salada-frutas', name: 'Salada de frutas', qty: 'Aprox. 130g (4 colheres de sopa)' };
const BANANA_PRATA = { id: 'banana', name: 'Banana prata', qty: '1 unidade média (65g)' };
const CAFE = { id: 'cafe', name: 'Café', qty: '1 xícara de café (80ml)' };
const ABACAXI = { id: 'abacaxi', name: 'Abacaxi', qty: '2 fatias pequenas (150g)' };
const BROCOLIS = { id: 'brocolis', name: 'Brócolis cozido', qty: '4 ramos médios (240g)' };
const VAGEM = { id: 'vagem', name: 'Vagem cozida', qty: '8 colheres de sopa cheias (160g)' };

// Substitui a "salada de folhas" (1 porção do grupo 2) no almoço e no jantar.
const FOLHOSOS = {
  id: 'folhosos',
  label: 'Salada (no lugar das folhas)',
  pick: 1,
  options: [
    { id: 'repolho-branco', name: 'Repolho branco cru', qty: '4 colheres de sopa cheias (40g)' },
    { id: 'repolho-roxo', name: 'Repolho roxo cru', qty: '4 colheres de sopa cheias (40g)' },
    { id: 'tomate-salada', name: 'Tomate salada', qty: '3 fatias grandes (90g)' },
  ],
};

export const MEALS = Object.freeze([
  {
    id: 'pre-treino',
    time: '06:00',
    name: 'Pré-treino',
    emoji: '⚡',
    variants: [
      {
        id: 'default',
        label: null,
        fixed: [],
        categories: [
          { id: 'bebida', label: 'Bebida', pick: 1, options: [CAFE] },
          {
            id: 'fruta',
            label: 'Fruta',
            pick: 1,
            options: [{ id: 'banana-nanica', name: 'Banana nanica', qty: '1 unidade média (65g)' }],
          },
        ],
      },
    ],
  },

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
              CAFE,
              { id: 'cha-mate', name: 'Chá mate', qty: '1 xícara de chá (180ml)' },
              { id: 'cha-erva-doce', name: 'Chá de erva doce', qty: '1 xícara de chá (180ml)' },
            ],
          },
          {
            id: 'proteina',
            label: 'Escolha 1 proteína',
            pick: 1,
            options: [
              { id: 'ovo', name: 'Ovo de galinha frito/mexido', qty: '2 unidades médias (100g)' },
              { id: 'atum', name: 'Atum sólido em óleo', qty: '4 colheres de sopa cheias (60g)' },
              { id: 'frango-desfiado', name: 'Peito de frango desfiado', qty: '2 colheres de sopa cheias (50g)' },
            ],
          },
          {
            id: 'fruta',
            label: 'Escolha 1 fruta',
            pick: 1,
            options: [
              { id: 'mamao-farelo', name: 'Mamão formosa + farelo de aveia', qty: '1 fatia média (170g)' },
              ABACAXI,
              { id: 'manga', name: 'Manga Tommy Atkins', qty: '1 unidade média (140g)' },
              { id: 'ameixa', name: 'Ameixa crua', qty: '3 unidades pequenas (102g)' },
              SALADA_FRUTAS,
            ],
          },
          {
            id: 'carboidrato',
            label: 'Escolha 1 carboidrato',
            pick: 1,
            options: [
              { id: 'pao-integral', name: 'Pão de forma integral', qty: '1 fatia (25g)' },
              { id: 'pao-frances', name: 'Pão francês', qty: '½ unidade (25g)' },
              { id: 'granola', name: 'Granola', qty: '2 colheres de sopa cheias (22g)' },
              { id: 'tapioca', name: 'Goma de tapioca', qty: '1 colher de sopa cheia (20g)' },
              { id: 'pao-artesano', name: 'Pão artesano (forma tradicional)', qty: '1 fatia (25g)' },
            ],
          },
          {
            id: 'laticinio',
            label: 'Escolha 1 laticínio',
            pick: 1,
            options: [
              { id: 'leite-desnatado', name: 'Leite desnatado UHT', qty: '1 copo americano duplo (240ml)' },
              { id: 'leite-semi', name: 'Leite semidesnatado', qty: '1 copo americano duplo (240ml)' },
              { id: 'leite-po', name: 'Leite semidesnatado em pó', qty: '2 colheres de sopa (25g)' },
              { id: 'cottage', name: 'Queijo cottage', qty: '4 colheres de sopa rasas (60g)' },
            ],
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
        note: 'Para variar: 1 fruta + ½ pote de iogurte natural + café ou chá sem açúcar.',
        fixed: ['Adição: Psyllium'],
        categories: [
          {
            id: 'fruta',
            label: 'Escolha 1 fruta',
            pick: 1,
            options: [
              { id: 'maca', name: 'Maçã Fuji', qty: '1 unidade pequena (90g)' },
              BANANA_PRATA,
              { id: 'laranja', name: 'Laranja pera', qty: '1 unidade média (140g)' },
              { id: 'melancia', name: 'Melancia', qty: '1 fatia média (200g)' },
              SALADA_FRUTAS,
            ],
          },
          {
            id: 'castanhas',
            label: 'Escolha 1 castanha/semente',
            pick: 1,
            options: [
              { id: 'mix-castanhas', name: 'Mix de castanhas', qty: '2 colheres de sopa (25g)' },
              { id: 'semente-abobora', name: 'Semente de abóbora', qty: '2 colheres de sopa rasas (30g)' },
              { id: 'castanha-para', name: 'Castanha-do-Brasil/Pará crua', qty: '4 unidades (16g)' },
              { id: 'semente-girassol', name: 'Semente de girassol', qty: '1 colher de sopa rasa (15g)' },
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
        note: 'Regra: 50% salada, 25% proteína, 25% carboidrato.',
        fixed: ['Sobremesa: 20g de chocolate 70% cacau'],
        categories: [
          FOLHOSOS,
          {
            id: 'vegetais',
            label: 'Escolha 1 legume',
            pick: 1,
            options: [
              VAGEM,
              { id: 'tomate', name: 'Tomate salada', qty: '6 fatias grandes (180g)' },
              { id: 'pepino', name: 'Pepino cru', qty: '2 unidades médias (200g)' },
              BROCOLIS,
            ],
          },
          {
            id: 'proteina',
            label: 'Escolha 1 proteína',
            pick: 1,
            options: [
              { id: 'frango-grelhado', name: 'Filé de frango grelhado', qty: '2 bifes pequenos (100g)' },
              { id: 'tilapia', name: 'Filé de tilápia cozido', qty: '2 filés médios (120g)' },
              { id: 'alcatra', name: 'Alcatra sem gordura grelhada', qty: '1 bife médio (100g)' },
              { id: 'pernil', name: 'Pernil de porco assado/grelhado', qty: '2 bifes pequenos (100g)' },
            ],
          },
          {
            id: 'carboidrato',
            label: 'Escolha 1 carboidrato',
            pick: 1,
            options: [
              { id: 'arroz-integral', name: 'Arroz integral cozido', qty: '2 colheres de sopa cheias (50g)' },
              { id: 'arroz-branco', name: 'Arroz branco cozido', qty: '2 colheres de sopa cheias (50g)' },
              { id: 'batata', name: 'Batata inglesa cozida', qty: '4 colheres de sopa cheias (100g)' },
              { id: 'macarrao-arroz', name: 'Macarrão de arroz cozido', qty: '2 colheres de arroz rasas (50g)' },
            ],
          },
          {
            id: 'leguminosa',
            label: 'Escolha 1 leguminosa',
            pick: 1,
            options: [
              { id: 'feijao-branco', name: 'Feijão branco cozido', qty: '2 colheres de arroz cheias (70g)' },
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
    id: 'lanche-tarde',
    time: '15:30',
    name: 'Lanche da tarde',
    emoji: '🥛',
    variants: [
      {
        id: 'principal',
        label: 'Principal',
        fixed: [],
        categories: [
          {
            id: 'fruta',
            label: 'Escolha 1 fruta',
            pick: 1,
            options: [
              ABACAXI,
              BANANA_PRATA,
              { id: 'mamao-papaia', name: 'Mamão papaia', qty: '1 unidade pequena (157g)' },
              { id: 'uva', name: 'Uva Rubi ou Itália', qty: '15 unidades (120g)' },
              SALADA_FRUTAS,
            ],
          },
          {
            id: 'laticinio',
            label: 'Escolha 1 laticínio',
            pick: 1,
            options: [
              { id: 'iogurte-aveia', name: 'Iogurte natural desnatado + aveia ou farelo de aveia', qty: '1 unidade (170ml)' },
              { id: 'coalhada', name: 'Coalhada desnatada', qty: '6 colheres de sopa cheias (180g)' },
              { id: 'iogurte', name: 'Iogurte natural', qty: '1 unidade (170ml)' },
            ],
          },
        ],
      },
      {
        id: 'opcao-1',
        label: 'Opção 1',
        fixed: [
          'Iogurte natural: 1 copo pequeno (165g)',
          'Morango: 5 unidades médias (60g)',
          'Farelo de aveia: 1 colher de sopa (10g)',
        ],
        categories: [],
      },
      {
        id: 'opcao-2',
        label: 'Opção 2',
        fixed: [
          'Kiwi: 1 unidade média (76g)',
          'Semente de linhaça: 1 colher de sobremesa cheia (10g)',
          'Iogurte natural: 1 copo pequeno (165g)',
        ],
        categories: [],
      },
      {
        id: 'opcao-3',
        label: 'Opção 3',
        fixed: [
          'Morango: 5 unidades médias (60g)',
          'Leite de amêndoa: 1 copo médio (200ml)',
          'Whey protein concentrado ou proteína isolada do arroz e ervilha: 1 medidor (30g)',
        ],
        categories: [],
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
        note: 'Prioridade: digestão leve, nada de comida pesada.',
        fixed: [],
        categories: [
          FOLHOSOS,
          {
            id: 'vegetais',
            label: 'Escolha 1 legume',
            pick: 1,
            options: [
              { id: 'sopa-legumes', name: 'Sopa de legumes com carne', qty: '1 concha média cheia (400g)' },
              { id: 'abobrinha', name: 'Abobrinha italiana refogada', qty: '4 colheres de arroz cheias (280g)' },
              BROCOLIS,
              VAGEM,
            ],
          },
          {
            id: 'proteina',
            label: 'Escolha 1 proteína',
            pick: 1,
            options: [
              { id: 'patinho', name: 'Patinho moído refogado', qty: '4 colheres de sopa cheias (100g)' },
              { id: 'sobrecoxa', name: 'Sobrecoxa de frango sem pele assada', qty: '2 unidades pequenas (100g)' },
              { id: 'lombo', name: 'Lombo de porco assado', qty: '2 fatias pequenas (90g)' },
              { id: 'sardinha', name: 'Sardinha em conserva no óleo', qty: '6 colheres de sopa (120g)' },
            ],
          },
          {
            id: 'carboidrato',
            label: 'Escolha 1 carboidrato',
            pick: 1,
            options: [
              { id: 'batata-doce', name: 'Batata doce cozida', qty: '1 fatia pequena (40g)' },
              { id: 'mandioca', name: 'Mandioca/aipim cozido', qty: '1 colher de sopa rasa (25g)' },
              { id: 'macarrao-arroz', name: 'Macarrão de arroz cozido', qty: '1 colher de arroz rasa (25g)' },
              { id: 'arroz-integral', name: 'Arroz integral cozido', qty: '1 colher de sopa cheia (25g)' },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'pos-treino',
    time: '22:00',
    name: 'Pós-treino',
    emoji: '💪',
    variants: [
      {
        id: 'default',
        label: null,
        fixed: [],
        categories: [
          {
            id: 'proteina',
            label: 'Escolha 1 whey',
            pick: 1,
            options: [
              { id: 'whey-concentrado', name: 'Whey protein concentrado', qty: '1 porção (34g)' },
              { id: 'whey-blend', name: 'Whey protein concentrado, isolado e hidrolisado', qty: '1 porção (34g)' },
              { id: 'whey-isolado', name: 'Whey protein isolado', qty: '1 porção (30g)' },
            ],
          },
        ],
      },
    ],
  },
]);

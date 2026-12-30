export const C = {
  ink: '#2b2560',
  soft: '#625c8c',
  link: '#4a3fb0',
  yellow: '#ffd35c',
  cream: '#fff3cd',
  field: '#efedfa',
  button: '#e4e0fb',
  line: '#e9e7f5',
  white: '#ffffff',
  danger: '#b3261e',
  food: '#7a70dc',
  foodMet: '#1f8a4c',
};

export const TINTS = {
  Blue: '#cfe6fb',
  Yellow: '#ffe9a8',
  Coral: '#ffd3c7',
  Green: '#d3edc4',
  Lilac: '#e0d8fa',
  Teal: '#c4ebe4',
};

export const TINT_NAMES: Record<keyof typeof TINTS, string> = {
  Blue: 'bleu',
  Yellow: 'jaune',
  Coral: 'corail',
  Green: 'vert',
  Lilac: 'lilas',
  Teal: 'turquoise',
};

export const FONT = {
  400: 'Figtree_400Regular',
  500: 'Figtree_500Medium',
  600: 'Figtree_600SemiBold',
  700: 'Figtree_700Bold',
  title: 'Gabarito_700Bold',
} as const;

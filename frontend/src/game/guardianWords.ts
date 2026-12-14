// Each guardian uses the same zero-based passage indices as the journey.
export const guardianWords: { en: string; pt: string; level: number }[][] = [
  [
    { en: "lack", pt: "sentir falta de", level: 0 },
    { en: "still", pt: "tranquilas", level: 1 },
    { en: "guides", pt: "guia", level: 2 },
    { en: "fear", pt: "temer", level: 3 },
    { en: "evil", pt: "mal", level: 3 },
    { en: "staff", pt: "cajado", level: 3 },
  ],
  [
    { en: "comfort", pt: "consolam", level: 3 },
    { en: "head", pt: "cabeça", level: 4 },
    { en: "oil", pt: "óleo", level: 4 },
    { en: "life", pt: "vida", level: 5 },
    { en: "hovering", pt: "pairando", level: 7 },
    { en: "evening", pt: "tarde", level: 10 },
  ],
  [
    { en: "surface", pt: "superfície", level: 7 },
    { en: "divide", pt: "separe", level: 11 },
    { en: "were", pt: "estavam", level: 12 },
    { en: "gathered", pt: "reunidas", level: 14 },
    { en: "together", pt: "juntas", level: 14 },
    { en: "place", pt: "lugar", level: 14 },
  ],
];

export const guardianPhrases: { en: string[]; pt: string; level: number }[][] = [
  [
    { en: ["I shall", "lack", "nothing"], pt: "Nada me faltará", level: 0 },
    { en: ["He", "guides", "me"], pt: "Ele me guia", level: 2 },
    { en: ["I will", "fear", "no evil"], pt: "Não temerei mal algum", level: 3 },
  ],
  [
    { en: ["You", "anoint", "my head", "with oil"], pt: "Tu unges minha cabeça com óleo", level: 4 },
    { en: ["all the", "days", "of my", "life"], pt: "todos os dias da minha vida", level: 5 },
    { en: ["There", "was", "evening"], pt: "Veio a tarde", level: 10 },
  ],
  [
    { en: ["the", "surface", "of the", "waters"], pt: "a superfície das águas", level: 7 },
    { en: ["let it", "divide", "the waters"], pt: "que ela separe as águas", level: 11 },
    { en: ["gathered", "together", "to one", "place"], pt: "reunidas em um só lugar", level: 14 },
  ],
];

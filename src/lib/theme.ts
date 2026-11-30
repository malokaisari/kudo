export interface Theme {
  name: string
  from: string
  to: string
  soft: string
}

export const THEMES: Theme[] = [
  { name: 'Sky', from: '#5fbeff', to: '#af8ff4', soft: 'rgba(95,190,255,0.18)' },
  { name: 'Ember', from: '#ffcd83', to: '#f05c6b', soft: 'rgba(240,92,107,0.16)' },
  { name: 'Mint', from: '#7ef1b3', to: '#5fbeff', soft: 'rgba(126,241,179,0.2)' },
  { name: 'Orchid', from: '#af8ff4', to: '#f05c6b', soft: 'rgba(175,143,244,0.2)' },
  { name: 'Sun', from: '#ffe08a', to: '#ffa36b', soft: 'rgba(255,224,138,0.28)' },
  { name: 'Ocean', from: '#85b1ed', to: '#122d45', soft: 'rgba(133,177,237,0.2)' },
  { name: 'Rose', from: '#ffb3c7', to: '#af8ff4', soft: 'rgba(255,179,199,0.24)' },
  { name: 'Lime', from: '#d7f36b', to: '#7ef1b3', soft: 'rgba(215,243,107,0.26)' },
]

export const themeOf = (i: number): Theme => THEMES[i] ?? THEMES[0]
export const gradient = (t: Theme, angle = 135) => `linear-gradient(${angle}deg, ${t.from}, ${t.to})`

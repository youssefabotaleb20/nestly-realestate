import { DIRECTIONS } from './plan'

const number = new Intl.NumberFormat('en')
export const price = (home) => `EGP ${number.format(home.price)}${home.deal === 'rent' ? ' a month' : ''}`
// "Bahari" is what people in Cairo ask for: the north side, which gets the breeze and little sun.
export const facing = (home) => `Faces ${DIRECTIONS[home.faces]}${home.faces === 0 ? ' (bahari)' : ''}`
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

const plain = (text) => text.toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, ' ')
export function matches(home, query) {
  const text = plain(`${home.name} ${home.area} ${home.city} ${home.line} ${home.rooms.map((r) => r.name).join(' ')} ${facing(home)} ${home.luxury ? 'luxury' : ''}`)
  return plain(query).split(' ').filter(Boolean).every((word) => text.includes(word))
}

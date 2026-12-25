// Senza accenti, apostrofi e maiuscole: "d'acciaio" trova "d’acciaio".
export const piatto = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').toLowerCase()

// Dati del gioco: varietà, potenziamenti, livelli. Ogni cosa ha il livello in cui si sblocca.
'use strict';
// c: colore delle cime, l: verde delle foglie, p: €/g, g: secondi di crescita, y: grammi a pianta, seed: costo del seme
const STRAINS = [
  { id: 'kush', n: 'Kush Lunare', c: '#dff2a0', l: '#2f8a3a', p: 6, g: 16, y: 5, seed: 4, lv: 1, cost: 0, ef: 'rilassante', ar: ['terroso', 'pino'] },
  { id: 'mango', n: 'Mango Nebula', c: '#ffb347', l: '#4fae3c', p: 11, g: 24, y: 6, seed: 9, lv: 3, cost: 350, ef: 'allegro', ar: ['tropicale', 'dolce'] },
  { id: 'purple', n: 'Purple Dusk', c: '#b98cff', l: '#3a8a52', p: 19, g: 34, y: 7, seed: 18, lv: 5, cost: 2200, ef: 'sonno', ar: ['frutti rossi', 'dolce'] },
  { id: 'gelato', n: 'Gelato Cosmico', c: '#ff8ad8', l: '#4a9e5a', p: 32, g: 46, y: 8, seed: 34, lv: 7, cost: 11000, ef: 'creativo', ar: ['dolce', 'agrumi'] },
  { id: 'oro', n: 'Oro Nero', c: '#ffd84a', l: '#2f7d3e', p: 60, g: 64, y: 9, seed: 70, lv: 9, cost: 55000, ef: 'concentrazione', ar: ['spezie', 'pino'] }
];
const SM = {}; STRAINS.forEach((s, i) => { s.i = i; SM[s.id] = s; });
const EF_IC = { rilassante: '🛋️', allegro: '😂', sonno: '🌙', creativo: '🎨', concentrazione: '🎯' };

// potenziamenti: ognuno si vede nella scena
const UPS = [
  { id: 'lampade', n: 'Lampade LED', lv: 2, max: 5, base: 120, k: 1.9, d: l => `Le piante crescono il ${25 * l}% più in fretta`, room: 'serra' },
  { id: 'barattoli', n: 'Barattoli grandi', lv: 2, max: 5, base: 90, k: 1.8, d: l => `Ogni barattolo tiene ${cap(l)}g`, room: 'negozio' },
  { id: 'irrigazione', n: 'Irrigazione', lv: 3, max: 3, base: 300, k: 2.6, d: l => l >= 3 ? 'Le piante non hanno più sete' : `L'acqua dura il ${[0, 60, 150][l]}% in più`, room: 'serra' },
  { id: 'insegna', n: 'Insegna al neon', lv: 3, max: 3, base: 250, k: 2.4, d: l => `+${20 * l}% clienti`, room: 'negozio' },
  { id: 'arredo', n: 'Arredamento', lv: 4, max: 4, base: 500, k: 2.2, d: l => `Clienti più pazienti (+${15 * l}%) e mance più ricche`, room: 'negozio' },
  { id: 'coccinelle', n: 'Coccinelle', lv: 5, max: 2, base: 900, k: 2.5, d: l => `Parassiti ${l >= 2 ? 'quasi spariti' : 'dimezzati'}`, room: 'serra' },
  { id: 'chill', n: 'Chill Zone', lv: 5, max: 3, base: 1200, k: 2.6, d: l => `${[0, 2, 4, 6][l]} posti: i clienti si siedono, fumano e chiedono snack`, room: 'chill' },
  { id: 'magazzino', n: 'Magazzino', lv: 4, max: 4, base: 700, k: 2.4, d: l => `Casse da ${[0, 150, 300, 600, 1200][l]}g per varietà${l >= 2 ? ' · concia +' + [0, 0, 5, 10, 15][l] + '% sul prezzo' : ''}`, room: 'magazzino' },
  { id: 'magazziniere', n: 'Magazziniere', lv: 5, max: 3, base: 1100, k: 2.5, d: l => `Porta in negozio quello che serve di più (clienti, vendite, preferiti) ogni ${[0, 10, 6, 3.5][l]}s (${[0, 10, 20, 40][l]}g alla volta)`, room: 'magazzino' },
  { id: 'giardiniere', n: 'Giardiniere', lv: 6, max: 3, base: 1800, k: 2.5, d: l => `Annaffia, raccoglie e decide da solo cosa piantare in base a cosa manca · ogni ${[0, 5, 3, 1.8][l]}s`, room: 'serra' },
  { id: 'laboratorio', n: 'Laboratorio incroci', lv: 8, max: 3, base: 15000, k: 2.4, d: l => `Crea varietà nuove · mix in ${[45, 45, 30, 18][l]}s`, room: 'magazzino' },
  { id: 'commesso', n: 'Commesso', lv: 6, max: 3, base: 1500, k: 2.4, d: l => `Vende da solo, propone alternative e qualche grammo in più · ogni ${cashInt(l).toFixed(1)}s`, room: 'negozio' }
];
const UM = {}; UPS.forEach(u => (UM[u.id] = u));
const cap = l => 20 + 12 * l;
const cashInt = l => [0, 7, 4.5, 2.8][l] || 7;
// vasi: si comprano uno alla volta, alcuni richiedono un livello
const POT_LV = [1, 1, 1, 1, 2, 3, 4, 5, 6, 7];
const potCost = n => Math.round(60 * Math.pow(1.75, n - 3));
const xpNeed = L => Math.round(14 * Math.pow(1.5, L - 1));
const PEST_LV = 4;

// cosa si sblocca a ogni livello (per l'annuncio)
function sbloccaLivello(L) {
  const out = [];
  STRAINS.forEach(s => { if (s.lv === L) out.push('varietà ' + s.n); });
  UPS.forEach(u => { if (u.lv === L) out.push(u.n); });
  POT_LV.forEach((l, i) => { if (l === L && i >= 3) out.push('vaso ' + (i + 1)); });
  if (L === 2) out.push('missioni');
  if (L === PEST_LV) out.push('attenzione: arrivano i parassiti');
  return out;
}

// Price and minimum-order lines carry numbers, so they cannot live in a flat dictionary.
// Each language supplies a template with {n} / {price} / {unit} placeholders plus the
// unit words that appear on the product pages.

export const PRICE_PATTERNS = {
  es: { moq: 'Pedido mínimo: {n} {unit}', price: 'Precio FOB: {price} / {unit}', units: { piece: 'pieza', pieces: 'piezas', set: 'juego', sets: 'juegos' } },
  pt: { moq: 'Pedido mínimo: {n} {unit}', price: 'Preço FOB: {price} / {unit}', units: { piece: 'peça', pieces: 'peças', set: 'jogo', sets: 'jogos' } },
  fr: { moq: 'Commande min. : {n} {unit}', price: 'Prix FOB : {price} / {unit}', units: { piece: 'pièce', pieces: 'pièces', set: 'lot', sets: 'lots' } },
  de: { moq: 'Mindestbestellmenge: {n} {unit}', price: 'FOB-Preis: {price} / {unit}', units: { piece: 'Stück', pieces: 'Stück', set: 'Satz', sets: 'Sätze' } },
  it: { moq: 'Ordine minimo: {n} {unit}', price: 'Prezzo FOB: {price} / {unit}', units: { piece: 'pezzo', pieces: 'pezzi', set: 'set', sets: 'set' } },
  nl: { moq: 'Min. bestelling: {n} {unit}', price: 'FOB-prijs: {price} / {unit}', units: { piece: 'stuk', pieces: 'stuks', set: 'set', sets: 'sets' } },
  ru: { moq: 'Мин. заказ: {n} {unit}', price: 'Цена FOB: {price} / {unit}', units: { piece: 'шт.', pieces: 'шт.', set: 'компл.', sets: 'компл.' } },
  ar: { moq: 'الحد الأدنى للطلب: {n} {unit}', price: 'سعر FOB: {price} / {unit}', units: { piece: 'قطعة', pieces: 'قطع', set: 'طقم', sets: 'أطقم' } },
  ja: { moq: '最小発注数量：{n}{unit}', price: 'FOB価格：{price}／{unit}', units: { piece: '個', pieces: '個', set: 'セット', sets: 'セット' } },
  ko: { moq: '최소 주문 수량: {n}{unit}', price: 'FOB 가격: {price} / {unit}', units: { piece: '개', pieces: '개', set: '세트', sets: '세트' } },
  hi: { moq: 'न्यूनतम ऑर्डर: {n} {unit}', price: 'FOB मूल्य: {price} / {unit}', units: { piece: 'पीस', pieces: 'पीस', set: 'सेट', sets: 'सेट' } },
  th: { moq: 'ขั้นต่ำในการสั่งซื้อ: {n} {unit}', price: 'ราคา FOB: {price} / {unit}', units: { piece: 'ชิ้น', pieces: 'ชิ้น', set: 'ชุด', sets: 'ชุด' } },
  tr: { moq: 'Minimum sipariş: {n} {unit}', price: 'FOB fiyat: {price} / {unit}', units: { piece: 'adet', pieces: 'adet', set: 'set', sets: 'set' } },
  vi: { moq: 'Số lượng tối thiểu: {n} {unit}', price: 'Giá FOB: {price} / {unit}', units: { piece: 'cái', pieces: 'cái', set: 'bộ', sets: 'bộ' } },
  id: { moq: 'Jumlah minimum: {n} {unit}', price: 'Harga FOB: {price} / {unit}', units: { piece: 'buah', pieces: 'buah', set: 'set', sets: 'set' } }
};
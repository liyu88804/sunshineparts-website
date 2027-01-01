// Commercial terms shown on product pages and the RFQ route.
// Single place to adjust: edit the three values below, nothing else needs to change.

export const MOQ_DEFAULT = '1 pc';
export const LEAD_TIME = '18–30 days after order confirmation';
export const REPLY_WINDOW = '2 working hours (08:30–18:00 GMT+8)';
export const REPLY_NOTE = 'Include your required delivery date, if known. Lead time is confirmed per model in the quotation.';

// Same commitment, written out for every language the product pages are rendered in.
export const LEAD_TIME_BY_LANGUAGE = {
  en: LEAD_TIME,
  es: '18–30 días tras la confirmación del pedido',
  pt: '18–30 dias após a confirmação do pedido',
  fr: '18–30 jours après confirmation de la commande',
  ru: '18–30 дней после подтверждения заказа',
  it: '18–30 giorni dopo la conferma dell’ordine',
  de: '18–30 Tage nach Auftragsbestätigung',
  nl: '18–30 dagen na orderbevestiging',
  ar: '18–30 يومًا بعد تأكيد الطلب',
  ko: '주문 확정 후 18~30일',
  ja: 'ご注文確定後18〜30日',
  hi: 'ऑर्डर पुष्टि के बाद 18–30 दिन',
  th: '18–30 วันหลังยืนยันคำสั่งซื้อ',
  tr: 'Sipariş onayından sonra 18–30 gün',
  vi: '18–30 ngày sau khi xác nhận đơn hàng',
  id: '18–30 hari setelah konfirmasi pesanan'
};
export const leadTimeFor = (language) => LEAD_TIME_BY_LANGUAGE[language] || LEAD_TIME;

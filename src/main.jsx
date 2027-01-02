import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { hydrateRoot, createRoot } from 'react-dom/client';
import { BrowserRouter, Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, Search, X, Upload, MessageCircle, ShieldCheck, Crosshair, Boxes, Globe2, ChevronDown } from 'lucide-react';
import { productsWithImages, families, familyBrands, hydrateCatalog, isCatalogComplete } from './catalog.js';
import { applyRouteMeta, isKnownRoute } from './seo.js';
import { POSTS, postBySlug, postHref } from './blog.js';
import { specsForModel } from './product-specs.js';
import { modelNoteFor } from './model-notes.js';
import { initAnalytics, trackPageView, trackEvent } from './analytics.js';
import { ACTIVE_LANGUAGE_CODES, DEFAULT_LANGUAGE, productPath, productForSlug, productSlugOf, slugifyModel, splitLang, withLang } from './routing.js';
import { translateStaticText, hasStaticText } from './i18n/static-text.js';
import { splitHeading } from './i18n/heading-split.js';
import { ensureDictionary } from './i18n/dictionary.js';
import './styles.css';
import { ModelLookup, BuyerLinks, SampleRequest, CategoryGuide, QuickRFQ, MotorCard, motorSearch } from './BuyerTools.jsx';
import PumpParts from './PumpParts.jsx';
import { categoryAt, categoryPath, categoryFor } from './buyer-categories.js';
import { MOQ_DEFAULT, leadTimeFor, REPLY_NOTE } from './commercial-terms.js';

const LangContext = createContext(DEFAULT_LANGUAGE);

// Every internal link keeps the active language prefix.
function Link({ to, ...rest }) {
  const lang = useContext(LangContext);
  const target = typeof to === 'string' && to.startsWith('/') ? withLang(lang, to) : to;
  return <RouterLink to={target} {...rest} />;
}

const WHATSAPP = '8613382230654';

// Product gallery covers ship as 800x800 masters and as 424px card variants
// (scripts/optimize-images.mjs). Grids and related-product strips ask for the
// variant; the detail gallery keeps the master.
function cardImage(src) {
  return typeof src === 'string' && /^\/assets\/images\/product-gallery\/[^/]+\/01\.webp$/.test(src)
    ? src.replace(/01\.webp$/, '01-card.webp')
    : src;
}
// Single place to swap the public contact address (e.g. to inquiry@sphyd.com).
const CONTACT_EMAIL = 'wxldpack@gmail.com';
// WeChat: the printed QR decodes to this card link, so the same button also works on desktop WeChat.
const WECHAT_LINK = 'https://u.wechat.com/EBOc-oIgRVl5dKlf1Hn4mJA';
const WECHAT_QR = '/assets/images/wechat-qr.png';

const LANGUAGE_OPTIONS = [
  ['en', 'GB', 'English'], ['es', 'ES', 'Español'], ['pt', 'PT', 'Português'], ['fr', 'FR', 'Français'], ['ru', 'RU', 'Русский язык'], ['it', 'IT', 'Italiano'], ['de', 'DE', 'Deutsch'], ['nl', 'NL', 'Nederlands'], ['ar', 'SA', 'العربية'], ['ko', 'KR', '한국어'], ['ja', 'JP', '日本語'], ['hi', 'IN', 'हिन्दी'], ['th', 'TH', 'ภาษาไทย'], ['tr', 'TR', 'Türkçe'], ['vi', 'VN', 'Tiếng Việt'], ['id', 'ID', 'Bahasa Indonesia']
];
// Retired languages keep their copy (a bookmark may still land on them) but leave the switcher.
const LANGUAGES = LANGUAGE_OPTIONS.filter(([code]) => ACTIVE_LANGUAGE_CODES.includes(code));

const COPY = {
  en: { home:'Home', about:'About Us', products:'Products', solutions:'Solutions', discover:'Discover', contact:'Contact Us', quote:'Request a quote', systems:'PRODUCT SYSTEMS', global:'GLOBAL INQUIRIES', explore:'Explore products', heroTitle:'ASCO Solenoid Valves', heroHighlight:'& Industrial Parts', heroCopy:'Sourcing for a plant, distributor or project? Send a parts list for itemized pricing and lead times on valves, pumps and automation components.', heroSpec:'MODEL MATCHING · REPLACEMENT SOURCING · GLOBAL SHIPPING', index:'PRODUCT INDEX', find:'Find the right', part:'part number.', intro:'Search the catalog by model, product family or application, then send a direct quotation request.', search:'Search model or product', capability:'FROM MODEL TO QUOTE', capabilityTitle:'Clarity for every purchase.', capabilityText:'Send a model number, a photo or an application detail. We help you identify the right component before you request a quote.', ready:'READY TO SOURCE', inquiryTitle:'Tell us what you need.', inquiryText:'Send the part number, quantity and destination. Attach a nameplate photo for faster matching.', open:'Open inquiry', whatsapp:'Chat on WhatsApp', start:'Start a sourcing conversation' },
  es: { home:'Inicio', about:'Sobre nosotros', products:'Productos', solutions:'Soluciones', discover:'Descubrir', contact:'Contacto', quote:'Solicitar cotización', systems:'SISTEMAS DE PRODUCTOS', global:'CONSULTAS GLOBALES', explore:'Explorar productos', heroTitle:'Componentes hidráulicos', heroHighlight:'y neumáticos organizados.', heroCopy:'Una ruta clara para bombas, válvulas, motores, cilindros y componentes de control de aire.', heroSpec:'7+ FAMILIAS / BÚSQUEDA POR MODELO / CONSULTA GLOBAL', index:'ÍNDICE DE PRODUCTOS', find:'Encuentra el', part:'número de pieza.', intro:'Comienza con un modelo, una familia o una aplicación. Cada artículo abre una solicitud de cotización.', search:'Buscar modelo o producto', capability:'DEL MODELO A LA COTIZACIÓN', capabilityTitle:'Precisión en cada consulta.', capabilityText:'Envíanos un modelo, una foto o los detalles de uso. Organizamos la información según la pieza que necesitas.', ready:'CUANDO ESTÉS LISTO', inquiryTitle:'¿Tienes un modelo?', inquiryText:'Indica el número de pieza, la cantidad y el destino. Adjunta una foto de la placa si la tienes.', open:'Abrir consulta', whatsapp:'Chatear por WhatsApp', start:'Iniciar conversación' },
  pt: { home:'Início', about:'Sobre nós', products:'Produtos', solutions:'Soluções', discover:'Descobrir', contact:'Contato', quote:'Solicitar cotação', systems:'SISTEMAS DE PRODUTOS', global:'CONSULTAS GLOBAIS', explore:'Explorar produtos', heroTitle:'Componentes hidráulicos', heroHighlight:'e pneumáticos organizados.', heroCopy:'Uma rota clara para bombas, válvulas, motores, cilindros e componentes de controle de ar.', heroSpec:'7+ FAMÍLIAS / BUSCA POR MODELO / CONSULTA GLOBAL', index:'ÍNDICE DE PRODUTOS', find:'Encontre o', part:'número da peça.', intro:'Comece com um modelo, uma família ou uma aplicação. Cada item abre uma solicitação de cotação.', search:'Buscar modelo ou produto', capability:'DO MODELO À COTAÇÃO', capabilityTitle:'Precisão em cada consulta.', capabilityText:'Envie um modelo, uma foto ou os detalhes da aplicação. Organizamos tudo em torno da peça que você precisa.', ready:'QUANDO ESTIVER PRONTO', inquiryTitle:'Você tem um modelo?', inquiryText:'Informe a peça, a quantidade e o destino. Anexe uma foto da placa se tiver.', open:'Abrir consulta', whatsapp:'Conversar no WhatsApp', start:'Iniciar conversa' },
  fr: { home:'Accueil', about:'À propos', products:'Produits', solutions:'Solutions', discover:'Découvrir', contact:'Contact', quote:'Demander un devis', systems:'SYSTÈMES PRODUITS', global:'DEMANDES INTERNATIONALES', explore:'Voir les produits', heroTitle:'Composants hydrauliques', heroHighlight:'et pneumatiques organisés.', heroCopy:'Un parcours clair pour les pompes, vannes, moteurs, vérins et composants pneumatiques.', heroSpec:'7+ FAMILLES / RECHERCHE PAR MODÈLE / DEMANDE DIRECTE', index:'INDEX PRODUITS', find:'Trouvez la', part:'bonne référence.', intro:'Commencez par un modèle, une famille ou une application. Chaque article ouvre une demande de devis.', search:'Rechercher un modèle ou produit', capability:'DU MODÈLE AU DEVIS', capabilityTitle:'La précision au cœur de la demande.', capabilityText:'Envoyez un modèle, une photo ou un détail d’application. Nous organisons les informations autour de la pièce recherchée.', ready:'À VOTRE SERVICE', inquiryTitle:'Vous avez une référence ?', inquiryText:'Indiquez la référence, la quantité et la destination. Ajoutez une photo de plaque si disponible.', open:'Ouvrir une demande', whatsapp:'Discuter sur WhatsApp', start:'Démarrer une conversation' },
  ru: { home:'Главная', about:'О компании', products:'Продукты', solutions:'Решения', discover:'Обзор', contact:'Контакты', quote:'Запросить цену', systems:'СИСТЕМЫ ПРОДУКТОВ', global:'ГЛОБАЛЬНЫЕ ЗАПРОСЫ', explore:'Смотреть продукты', heroTitle:'Гидравлические и', heroHighlight:'пневматические компоненты.', heroCopy:'Понятный каталог насосов, клапанов, моторов, цилиндров и пневматических компонентов.', heroSpec:'7+ КАТЕГОРИЙ / ПОИСК ПО МОДЕЛИ / ПРЯМОЙ ЗАПРОС', index:'КАТАЛОГ ПРОДУКТОВ', find:'Найдите нужный', part:'номер детали.', intro:'Начните с модели, категории или применения. Каждый товар открывает запрос на коммерческое предложение.', search:'Поиск модели или продукта', capability:'ОТ МОДЕЛИ К ЦЕНЕ', capabilityTitle:'Точность в каждом запросе.', capabilityText:'Отправьте номер модели, фото или описание применения. Мы подберём маршрут именно для нужной детали.', ready:'МЫ ГОТОВЫ', inquiryTitle:'У вас есть модель?', inquiryText:'Укажите номер детали, количество и пункт назначения. Прикрепите фото шильдика.', open:'Открыть запрос', whatsapp:'Написать в WhatsApp', start:'Начать диалог' },
  it: { home:'Home', about:'Chi siamo', products:'Prodotti', solutions:'Soluzioni', discover:'Scopri', contact:'Contatti', quote:'Richiedi un preventivo', systems:'SISTEMI DI PRODOTTI', global:'RICHIESTE GLOBALI', explore:'Esplora prodotti', heroTitle:'Componenti idraulici', heroHighlight:'e pneumatici organizzati.', heroCopy:'Un percorso chiaro per pompe, valvole, motori, cilindri e componenti per l’aria.', heroSpec:'7+ FAMIGLIE / RICERCA PER MODELLO / RICHIESTA DIRETTA', index:'INDICE PRODOTTI', find:'Trova il', part:'codice giusto.', intro:'Inizia da un modello, una famiglia o un’applicazione. Ogni articolo apre una richiesta di preventivo.', search:'Cerca modello o prodotto', capability:'DAL MODELLO AL PREVENTIVO', capabilityTitle:'Precisione in ogni richiesta.', capabilityText:'Invia un modello, una foto o un dettaglio applicativo. Organizziamo le informazioni sulla parte che ti serve.', ready:'SIAMO PRONTI', inquiryTitle:'Hai un modello?', inquiryText:'Indica codice, quantità e destinazione. Allega una foto della targhetta se disponibile.', open:'Apri richiesta', whatsapp:'Chat su WhatsApp', start:'Inizia una conversazione' },
  de: { home:'Startseite', about:'Über uns', products:'Produkte', solutions:'Lösungen', discover:'Entdecken', contact:'Kontakt', quote:'Angebot anfordern', systems:'PRODUKTSYSTEME', global:'GLOBALE ANFRAGEN', explore:'Produkte ansehen', heroTitle:'Hydraulische und', heroHighlight:'pneumatische Komponenten.', heroCopy:'Ein klarer Produktweg für Pumpen, Ventile, Motoren, Zylinder und Luftsteuerung.', heroSpec:'7+ PRODUKTFAMILIEN / MODELLSUCHE / DIREKTE ANFRAGE', index:'PRODUKTINDEX', find:'Die richtige', part:'Artikelnummer finden.', intro:'Starten Sie mit Modell, Produktfamilie oder Anwendung. Jeder Artikel öffnet eine Angebotsanfrage.', search:'Modell oder Produkt suchen', capability:'VOM MODELL ZUM ANGEBOT', capabilityTitle:'Präzision bei jeder Anfrage.', capabilityText:'Senden Sie Modellnummer, Foto oder Anwendungsdetails. Wir ordnen alles rund um das benötigte Teil.', ready:'WIR SIND BEREIT', inquiryTitle:'Haben Sie ein Modell?', inquiryText:'Nennen Sie Artikelnummer, Menge und Zielort. Fügen Sie ein Typenschildfoto hinzu.', open:'Anfrage öffnen', whatsapp:'Über WhatsApp chatten', start:'Gespräch starten' },
  nl: { home:'Home', about:'Over ons', products:'Producten', solutions:'Oplossingen', discover:'Ontdekken', contact:'Contact', quote:'Offerte aanvragen', systems:'PRODUCTSYSTEMEN', global:'WERELDWIJDE AANVRAGEN', explore:'Producten bekijken', heroTitle:'Hydraulische en', heroHighlight:'pneumatische componenten.', heroCopy:'Een duidelijke route voor pompen, kleppen, motoren, cilinders en luchtcomponenten.', heroSpec:'7+ PRODUCTFAMILIES / MODELZOEKER / DIRECTE AANVRAAG', index:'PRODUCTINDEX', find:'Vind het juiste', part:'onderdeelnummer.', intro:'Begin met een model, productfamilie of toepassing. Elk item opent een offerteaanvraag.', search:'Model of product zoeken', capability:'VAN MODEL NAAR OFFERTE', capabilityTitle:'Precisie bij elke aanvraag.', capabilityText:'Stuur een modelnummer, foto of toepassingsdetail. Wij organiseren alles rond het onderdeel dat u nodig heeft.', ready:'WIJ STAAN KLAAR', inquiryTitle:'Heeft u een model?', inquiryText:'Geef onderdeelnummer, aantal en bestemming door. Voeg een typeplaatfoto toe.', open:'Aanvraag openen', whatsapp:'Chatten via WhatsApp', start:'Gesprek starten' },
  ar: { home:'الرئيسية', about:'من نحن', products:'المنتجات', solutions:'الحلول', discover:'اكتشف', contact:'اتصل بنا', quote:'طلب عرض سعر', systems:'أنظمة المنتجات', global:'استفسارات عالمية', explore:'استكشف المنتجات', heroTitle:'مكوّنات هيدروليكية', heroHighlight:'وهوائية منظمة.', heroCopy:'مسار واضح للمضخات والصمامات والمحركات والأسطوانات ومكوّنات التحكم بالهواء.', heroSpec:'7+ فئات منتجات / البحث بالنموذج / استفسار مباشر', index:'فهرس المنتجات', find:'اعثر على', part:'رقم القطعة المناسب.', intro:'ابدأ برقم نموذج أو فئة منتج أو تطبيق. كل منتج يفتح طلب عرض سعر مباشر.', search:'ابحث عن نموذج أو منتج', capability:'من النموذج إلى عرض السعر', capabilityTitle:'دقة في كل استفسار.', capabilityText:'أرسل رقم النموذج أو صورة أو تفاصيل التطبيق. ننظم المعلومات حول القطعة التي تحتاجها.', ready:'نحن جاهزون', inquiryTitle:'هل لديك نموذج؟', inquiryText:'أرسل رقم القطعة والكمية والوجهة، وأرفق صورة لوحة البيانات إن وجدت.', open:'فتح استفسار', whatsapp:'الدردشة عبر واتساب', start:'ابدأ محادثة' },
  ko: { home:'홈', about:'회사 소개', products:'제품', solutions:'솔루션', discover:'둘러보기', contact:'문의하기', quote:'견적 요청', systems:'제품 시스템', global:'글로벌 문의', explore:'제품 보기', heroTitle:'유압 및 공압', heroHighlight:'부품을 한곳에서.', heroCopy:'펌프, 밸브, 모터, 실린더와 공압 부품을 명확하게 찾을 수 있습니다.', heroSpec:'7개 이상의 제품군 / 모델 검색 / 직접 문의', index:'제품 목록', find:'정확한', part:'부품 번호를 찾으세요.', intro:'모델, 제품군 또는 용도로 시작하세요. 모든 제품에서 바로 견적을 요청할 수 있습니다.', search:'모델 또는 제품 검색', capability:'모델에서 견적으로', capabilityTitle:'문의 단계마다 정확하게.', capabilityText:'모델 번호, 사진 또는 사용 정보를 보내주세요. 필요한 부품을 중심으로 정보를 정리합니다.', ready:'문의하세요', inquiryTitle:'모델이 있으신가요?', inquiryText:'부품 번호, 수량과 목적지를 알려주세요. 명판 사진도 첨부할 수 있습니다.', open:'문의 열기', whatsapp:'WhatsApp 상담', start:'상담 시작' },
  ja: { home:'ホーム', about:'会社概要', products:'製品', solutions:'ソリューション', discover:'詳しく見る', contact:'お問い合わせ', quote:'見積もりを依頼', systems:'製品システム', global:'グローバルお問い合わせ', explore:'製品を見る', heroTitle:'油圧・空圧', heroHighlight:'コンポーネントを整理.', heroCopy:'ポンプ、バルブ、モーター、シリンダー、空圧部品を見つけやすくご案内します。', heroSpec:'7以上の製品カテゴリ / 型式検索 / 直接お問い合わせ', index:'製品一覧', find:'正しい', part:'部品番号を探す.', intro:'型式、製品カテゴリ、用途から検索できます。各製品から直接見積もりを依頼できます。', search:'型式または製品を検索', capability:'型式から見積もりへ', capabilityTitle:'お問い合わせに確かな精度を.', capabilityText:'型式番号、写真、用途をお送りください。必要な部品を中心に情報を整理します。', ready:'お問い合わせください', inquiryTitle:'型式はお決まりですか？', inquiryText:'部品番号、数量、納入先をお知らせください。銘板写真も添付できます。', open:'問い合わせを開く', whatsapp:'WhatsAppで相談', start:'相談を始める' },
  hi: { home:'होम', about:'हमारे बारे में', products:'उत्पाद', solutions:'समाधान', discover:'देखें', contact:'संपर्क', quote:'कोटेशन मांगें', systems:'उत्पाद सिस्टम', global:'वैश्विक पूछताछ', explore:'उत्पाद देखें', heroTitle:'हाइड्रोलिक और', heroHighlight:'न्यूमैटिक घटक व्यवस्थित.', heroCopy:'पंप, वाल्व, मोटर, सिलेंडर और एयर-कंट्रोल घटकों के लिए स्पष्ट उत्पाद मार्ग।', heroSpec:'7+ उत्पाद परिवार / मॉडल खोज / सीधी पूछताछ', index:'उत्पाद सूची', find:'सही', part:'पार्ट नंबर खोजें.', intro:'मॉडल, उत्पाद परिवार या एप्लिकेशन से शुरू करें। हर उत्पाद से कोटेशन मांगा जा सकता है।', search:'मॉडल या उत्पाद खोजें', capability:'मॉडल से कोटेशन तक', capabilityTitle:'हर पूछताछ में सटीकता.', capabilityText:'मॉडल नंबर, फोटो या उपयोग की जानकारी भेजें। हम आपकी जरूरत के पार्ट के अनुसार जानकारी व्यवस्थित करेंगे।', ready:'हम तैयार हैं', inquiryTitle:'क्या आपके पास मॉडल है?', inquiryText:'पार्ट नंबर, मात्रा और गंतव्य बताएं। नेमप्लेट फोटो भी जोड़ें।', open:'पूछताछ खोलें', whatsapp:'WhatsApp पर बात करें', start:'बातचीत शुरू करें' },
  th: { home:'หน้าแรก', about:'เกี่ยวกับเรา', products:'สินค้า', solutions:'โซลูชัน', discover:'ค้นพบ', contact:'ติดต่อเรา', quote:'ขอใบเสนอราคา', systems:'ระบบสินค้า', global:'สอบถามทั่วโลก', explore:'ดูสินค้า', heroTitle:'ส่วนประกอบไฮดรอลิก', heroHighlight:'และนิวเมติกอย่างเป็นระบบ', heroCopy:'ค้นหาปั๊ม วาล์ว มอเตอร์ กระบอกสูบ และส่วนประกอบควบคุมอากาศได้อย่างชัดเจน', heroSpec:'มากกว่า 7 กลุ่มสินค้า / ค้นหาตามรุ่น / สอบถามโดยตรง', index:'รายการสินค้า', find:'ค้นหา', part:'หมายเลขชิ้นส่วนที่ใช่', intro:'เริ่มจากรุ่น กลุ่มสินค้า หรือการใช้งาน ทุกสินค้าสามารถขอใบเสนอราคาได้โดยตรง', search:'ค้นหารุ่นหรือสินค้า', capability:'จากรุ่นสู่ใบเสนอราคา', capabilityTitle:'แม่นยำในทุกการสอบถาม', capabilityText:'ส่งหมายเลขรุ่น รูปภาพ หรือรายละเอียดการใช้งาน เราจะจัดข้อมูลตามชิ้นส่วนที่คุณต้องการ', ready:'เราพร้อมช่วยคุณ', inquiryTitle:'มีรุ่นสินค้าแล้วหรือยัง', inquiryText:'แจ้งหมายเลขชิ้นส่วน จำนวน และปลายทาง พร้อมแนบรูปป้ายสินค้าได้', open:'เปิดการสอบถาม', whatsapp:'แชทผ่าน WhatsApp', start:'เริ่มพูดคุย' },
  tr: { home:'Ana sayfa', about:'Hakkımızda', products:'Ürünler', solutions:'Çözümler', discover:'Keşfet', contact:'İletişim', quote:'Teklif isteyin', systems:'ÜRÜN SİSTEMLERİ', global:'GLOBAL TALEPLER', explore:'Ürünleri incele', heroTitle:'Hidrolik ve pnömatik', heroHighlight:'komponentler, düzenli.', heroCopy:'Pompalar, valfler, motorlar, silindirler ve hava kontrol komponentleri için net bir ürün yolu.', heroSpec:'7+ ÜRÜN AİLESİ / MODEL ARAMA / DOĞRUDAN TALEP', index:'ÜRÜN İNDEKSİ', find:'Doğru', part:'parça numarasını bulun.', intro:'Model, ürün ailesi veya uygulama ile başlayın. Her ürün doğrudan teklif talebi açar.', search:'Model veya ürün ara', capability:'MODELDEN TEKLİFE', capabilityTitle:'Her talepte hassasiyet.', capabilityText:'Model numarası, fotoğraf veya uygulama detayını gönderin. Bilgileri ihtiyacınız olan parçaya göre düzenliyoruz.', ready:'SİZİN İÇİN HAZIRIZ', inquiryTitle:'Bir modeliniz var mı?', inquiryText:'Parça numarası, miktar ve varış yerini belirtin. İsim plakası fotoğrafı ekleyin.', open:'Talep aç', whatsapp:'WhatsApp ile yazın', start:'Görüşme başlat' },
  vi: { home:'Trang chủ', about:'Về chúng tôi', products:'Sản phẩm', solutions:'Giải pháp', discover:'Khám phá', contact:'Liên hệ', quote:'Yêu cầu báo giá', systems:'HỆ THỐNG SẢN PHẨM', global:'YÊU CẦU TOÀN CẦU', explore:'Xem sản phẩm', heroTitle:'Linh kiện thủy lực', heroHighlight:'và khí nén rõ ràng.', heroCopy:'Lộ trình sản phẩm rõ ràng cho bơm, van, mô tơ, xi lanh và linh kiện điều khiển khí.', heroSpec:'7+ NHÓM SẢN PHẨM / TÌM THEO MODEL / YÊU CẦU TRỰC TIẾP', index:'DANH MỤC SẢN PHẨM', find:'Tìm đúng', part:'mã linh kiện.', intro:'Bắt đầu bằng model, nhóm sản phẩm hoặc ứng dụng. Mỗi sản phẩm đều có thể yêu cầu báo giá trực tiếp.', search:'Tìm model hoặc sản phẩm', capability:'TỪ MODEL ĐẾN BÁO GIÁ', capabilityTitle:'Chính xác trong từng yêu cầu.', capabilityText:'Gửi mã model, hình ảnh hoặc thông tin ứng dụng. Chúng tôi sắp xếp theo đúng linh kiện bạn cần.', ready:'CHÚNG TÔI ĐÃ SẴN SÀNG', inquiryTitle:'Bạn đã có model chưa?', inquiryText:'Cho biết mã linh kiện, số lượng và điểm đến. Có thể đính kèm ảnh bảng tên.', open:'Mở yêu cầu', whatsapp:'Chat trên WhatsApp', start:'Bắt đầu trao đổi' },
  id: { home:'Beranda', about:'Tentang kami', products:'Produk', solutions:'Solusi', discover:'Jelajahi', contact:'Kontak', quote:'Minta penawaran', systems:'SISTEM PRODUK', global:'PERTANYAAN GLOBAL', explore:'Jelajahi produk', heroTitle:'Komponen hidrolik', heroHighlight:'dan pneumatik yang rapi.', heroCopy:'Jalur produk yang jelas untuk pompa, katup, motor, silinder, dan komponen kontrol udara.', heroSpec:'7+ KELUARGA PRODUK / CARI MODEL / PERTANYAAN LANGSUNG', index:'INDEKS PRODUK', find:'Temukan', part:'nomor komponen yang tepat.', intro:'Mulai dari model, keluarga produk, atau aplikasi. Setiap item membuka permintaan penawaran langsung.', search:'Cari model atau produk', capability:'DARI MODEL KE PENAWARAN', capabilityTitle:'Presisi di setiap pertanyaan.', capabilityText:'Kirim nomor model, foto, atau detail aplikasi. Kami menyusun informasi sesuai komponen yang Anda butuhkan.', ready:'KAMI SIAP', inquiryTitle:'Sudah memiliki model?', inquiryText:'Kirim nomor komponen, jumlah, dan tujuan. Lampirkan foto nameplate bila ada.', open:'Buka pertanyaan', whatsapp:'Chat melalui WhatsApp', start:'Mulai percakapan' }
};

function uniqueCards(cards) {
  const seen = new Set();
  return cards.filter(([label, image]) => {
    if (seen.has(image)) return false;
    seen.add(image);
    return true;
  });
}

const isPlaceholderModel = (model) => !model || /^(verify model|unknown model|model to be confirmed)$/i.test(String(model).trim());
const modelTokens = (model) => String(model || '').toLowerCase().split(/[,/;|]+/).map((value) => value.replace(/[^a-z0-9]+/g, '')).filter(Boolean);
const modelMatches = (candidate, requested) => {
  if (isPlaceholderModel(candidate) || isPlaceholderModel(requested)) return false;
  const left = modelTokens(candidate);
  const right = modelTokens(requested);
  return right.some((token) => left.includes(token)) || left.some((token) => right.includes(token));
};
const modelLabel = (item) => {
  if (isPlaceholderModel(item?.model)) return item?.name || 'Product model to be confirmed';
  const brand = item?.brand && !String(item.model).toLowerCase().startsWith(String(item.brand).toLowerCase()) ? `${item.brand} ` : '';
  return `${brand}${item.model}`;
};
const detailHref = (item) => productPath(item);

// Routes whose markup is built from the imported catalogue: they wait for it before hydrating so
// the DOM React attaches to matches the prerendered HTML.
const routeNeedsCatalog = (routePath) => routePath === '/' || routePath.startsWith('/products') || Boolean(categoryAt(routePath));
const catalogSlugs = () => new Set(
  productsWithImages.flatMap((item) => [productSlugOf(item), ...(item.variants || []).map((variant) => productSlugOf(variant))])
);
const productSlugFromPath = (routePath) => {
  const prefix = routePath.startsWith('/products/item/') ? '/products/item/' : '/products/detail/';
  try {
    return decodeURIComponent(routePath.slice(prefix.length));
  } catch {
    return '';
  }
};
const usableModels = (items) => items.filter((item) => !isPlaceholderModel(item?.model));
const familyLabel = (family) => ({ Pumps: 'Hydraulic Pumps', Valves: 'Hydraulic Valves', 'Pneumatic Valves': 'Pneumatic Valves', Cylinders: 'Cylinders & Actuators', 'Solenoid Valves': 'Solenoid Valves' }[family] || family);
const PRODUCT_UI = {
  en: { all:'All', pumps:'Hydraulic Pumps', valves:'Hydraulic Valves', solenoid:'Solenoid Valves', pneumatic:'Pneumatic Valves', cylinders:'Cylinders & Actuators', component:'component', application:'industrial and mobile machinery applications', groups:'visual product groups', click:'Click a card for detail', open:'Open detail', detail:'Product detail', productFamily:'Product family', modelSeries:'Model / series', fit:'Application', moq:'MOQ', fob:'FOB price', source:'Source reference', request:'Request a quote', email:'Email product inquiry', onRequest:'On request', notProvided:'Not provided', products:'Products', actual:'ACTUAL PRODUCT IMAGE', representative:'CATEGORY REPRESENTATIVE', factory:'Factory-direct' },
  es: { all:'Todos', pumps:'Bombas hidráulicas', valves:'Válvulas hidráulicas', solenoid:'Válvulas solenoides', pneumatic:'Válvulas neumáticas', cylinders:'Cilindros y actuadores', component:'componente', application:'aplicaciones industriales y maquinaria móvil', groups:'grupos de productos', click:'Haz clic en una tarjeta para ver el detalle', open:'Abrir detalle', detail:'Detalle del producto', productFamily:'Familia de producto', modelSeries:'Modelo / serie', fit:'Aplicación', moq:'MOQ', fob:'Precio FOB', source:'Referencia de origen', request:'Solicitar cotización', email:'Consulta por email', onRequest:'A consultar', notProvided:'No indicado', products:'Productos', actual:'IMAGEN REAL DEL PRODUCTO', representative:'IMAGEN REPRESENTATIVA', factory:'Directo de fábrica' },
  pt: { all:'Todos', pumps:'Bombas hidráulicas', valves:'Válvulas hidráulicas', solenoid:'Válvulas solenoides', pneumatic:'Válvulas pneumáticas', cylinders:'Cilindros e atuadores', component:'componente', application:'aplicações industriais e máquinas móveis', groups:'grupos de produtos', click:'Clique em um cartão para ver os detalhes', open:'Abrir detalhes', detail:'Detalhes do produto', productFamily:'Família do produto', modelSeries:'Modelo / série', fit:'Aplicação', moq:'MOQ', fob:'Preço FOB', source:'Referência da origem', request:'Solicitar cotação', email:'Consulta por email', onRequest:'Sob consulta', notProvided:'Não informado', products:'Produtos', actual:'IMAGEM REAL DO PRODUTO', representative:'IMAGEM REPRESENTATIVA', factory:'Direto da fábrica' },
  fr: { all:'Tous', pumps:'Pompes hydrauliques', valves:'Vannes hydrauliques', solenoid:'Électrovannes', pneumatic:'Vannes pneumatiques', cylinders:'Vérins et actionneurs', component:'composant', application:'applications industrielles et machines mobiles', groups:'groupes de produits', click:'Cliquez sur une carte pour voir le détail', open:'Voir le détail', detail:'Détail du produit', productFamily:'Famille de produit', modelSeries:'Modèle / série', fit:'Application', moq:'MOQ', fob:'Prix FOB', source:'Référence source', request:'Demander un devis', email:'Demande par email', onRequest:'Sur demande', notProvided:'Non fourni', products:'Produits', actual:'IMAGE RÉELLE DU PRODUIT', representative:'IMAGE REPRÉSENTATIVE', factory:'Direct usine' },
  ru: { all:'Все', pumps:'Гидравлические насосы', valves:'Гидравлические клапаны', solenoid:'Соленоидные клапаны', pneumatic:'Пневматические клапаны', cylinders:'Цилиндры и приводы', component:'компонент', application:'промышленные и мобильные машины', groups:'группы продукции', click:'Нажмите на карточку для просмотра', open:'Открыть детали', detail:'Детали продукта', productFamily:'Категория продукта', modelSeries:'Модель / серия', fit:'Применение', moq:'MOQ', fob:'Цена FOB', source:'Источник', request:'Запросить цену', email:'Запрос по email', onRequest:'По запросу', notProvided:'Не указано', products:'Продукты', actual:'РЕАЛЬНОЕ ИЗОБРАЖЕНИЕ', representative:'ПРЕДСТАВИТЕЛЬСКОЕ ИЗОБРАЖЕНИЕ', factory:'Прямые поставки' },
  it: { all:'Tutti', pumps:'Pompe idrauliche', valves:'Valvole idrauliche', solenoid:'Elettrovalvole', pneumatic:'Valvole pneumatiche', cylinders:'Cilindri e attuatori', component:'componente', application:'applicazioni industriali e macchinari mobili', groups:'gruppi prodotto', click:'Fai clic su una scheda per i dettagli', open:'Apri dettagli', detail:'Dettaglio prodotto', productFamily:'Famiglia prodotto', modelSeries:'Modello / serie', fit:'Applicazione', moq:'MOQ', fob:'Prezzo FOB', source:'Riferimento origine', request:'Richiedi preventivo', email:'Richiesta via email', onRequest:'Su richiesta', notProvided:'Non fornito', products:'Prodotti', actual:'IMMAGINE REALE DEL PRODOTTO', representative:'IMMAGINE RAPPRESENTATIVA', factory:'Diretto dalla fabbrica' },
  de: { all:'Alle', pumps:'Hydraulikpumpen', valves:'Hydraulikventile', solenoid:'Magnetventile', pneumatic:'Pneumatikventile', cylinders:'Zylinder und Antriebe', component:'Komponente', application:'industrielle und mobile Maschinen', groups:'Produktgruppen', click:'Für Details auf eine Karte klicken', open:'Details öffnen', detail:'Produktdetails', productFamily:'Produktfamilie', modelSeries:'Modell / Serie', fit:'Anwendung', moq:'MOQ', fob:'FOB-Preis', source:'Quellreferenz', request:'Angebot anfordern', email:'Produktanfrage per E-Mail', onRequest:'Auf Anfrage', notProvided:'Nicht angegeben', products:'Produkte', actual:'ECHTES PRODUKTBILD', representative:'REPRÄSENTATIVES BILD', factory:'Direkt ab Werk' },
  nl: { all:'Alle', pumps:'Hydraulische pompen', valves:'Hydraulische kleppen', solenoid:'Magneetkleppen', pneumatic:'Pneumatische kleppen', cylinders:'Cilinders en actuatoren', component:'component', application:'industriële en mobiele machines', groups:'productgroepen', click:'Klik op een kaart voor details', open:'Details openen', detail:'Productdetails', productFamily:'Productfamilie', modelSeries:'Model / serie', fit:'Toepassing', moq:'MOQ', fob:'FOB-prijs', source:'Bronreferentie', request:'Offerte aanvragen', email:'Productaanvraag per e-mail', onRequest:'Op aanvraag', notProvided:'Niet opgegeven', products:'Producten', actual:'ECHTE PRODUCTAFBEELDING', representative:'REPRESENTATIEVE AFBEELDING', factory:'Direct uit de fabriek' },
  ar: { all:'الكل', pumps:'مضخات هيدروليكية', valves:'صمامات هيدروليكية', solenoid:'صمامات لولبية', pneumatic:'صمامات هوائية', cylinders:'أسطوانات ومشغلات', component:'مكوّن', application:'تطبيقات صناعية وآلات متنقلة', groups:'مجموعات المنتجات', click:'اضغط على البطاقة لعرض التفاصيل', open:'فتح التفاصيل', detail:'تفاصيل المنتج', productFamily:'عائلة المنتج', modelSeries:'الطراز / السلسلة', fit:'التطبيق', moq:'الحد الأدنى للطلب', fob:'سعر FOB', source:'مرجع المصدر', request:'طلب عرض سعر', email:'استفسار عبر البريد', onRequest:'عند الطلب', notProvided:'غير متوفر', products:'المنتجات', actual:'صورة المنتج الفعلية', representative:'صورة تمثيلية', factory:'مباشر من المصنع' },
  ko: { all:'전체', pumps:'유압 펌프', valves:'유압 밸브', solenoid:'솔레노이드 밸브', pneumatic:'공압 밸브', cylinders:'실린더 및 액추에이터', component:'부품', application:'산업 및 이동 장비용 애플리케이션', groups:'제품 그룹', click:'카드를 눌러 상세 보기', open:'상세 보기', detail:'제품 상세', productFamily:'제품군', modelSeries:'모델 / 시리즈', fit:'적용 분야', moq:'최소 주문 수량', fob:'FOB 가격', source:'출처', request:'견적 요청', email:'이메일 문의', onRequest:'문의 필요', notProvided:'제공되지 않음', products:'제품', actual:'실제 제품 이미지', representative:'대표 이미지', factory:'공장 직송' },
  ja: { all:'すべて', pumps:'油圧ポンプ', valves:'油圧バルブ', solenoid:'ソレノイドバルブ', pneumatic:'空圧バルブ', cylinders:'シリンダー・アクチュエータ', component:'コンポーネント', application:'産業機械・移動機械向け用途', groups:'製品グループ', click:'カードをクリックして詳細を見る', open:'詳細を開く', detail:'製品詳細', productFamily:'製品カテゴリ', modelSeries:'型式 / シリーズ', fit:'用途', moq:'最小発注数量', fob:'FOB価格', source:'出典', request:'見積もりを依頼', email:'製品を問い合わせる', onRequest:'要問い合わせ', notProvided:'未提供', products:'製品', actual:'実製品画像', representative:'代表画像', factory:'工場直送' },
  hi: { all:'सभी', pumps:'हाइड्रोलिक पंप', valves:'हाइड्रोलिक वाल्व', solenoid:'सोलनॉइड वाल्व', pneumatic:'न्यूमैटिक वाल्व', cylinders:'सिलेंडर और एक्ट्यूएटर', component:'घटक', application:'औद्योगिक और मोबाइल मशीनरी अनुप्रयोग', groups:'उत्पाद समूह', click:'विवरण के लिए कार्ड पर क्लिक करें', open:'विवरण खोलें', detail:'उत्पाद विवरण', productFamily:'उत्पाद परिवार', modelSeries:'मॉडल / श्रृंखला', fit:'अनुप्रयोग', moq:'न्यूनतम ऑर्डर', fob:'FOB मूल्य', source:'स्रोत संदर्भ', request:'कोटेशन मांगें', email:'ईमेल पूछताछ', onRequest:'अनुरोध पर', notProvided:'उपलब्ध नहीं', products:'उत्पाद', actual:'वास्तविक उत्पाद चित्र', representative:'प्रतिनिधि चित्र', factory:'फैक्टरी से सीधे' },
  th: { all:'ทั้งหมด', pumps:'ปั๊มไฮดรอลิก', valves:'วาล์วไฮดรอลิก', solenoid:'โซลินอยด์วาล์ว', pneumatic:'วาล์วนิวเมติก', cylinders:'กระบอกสูบและแอคชูเอเตอร์', component:'ส่วนประกอบ', application:'การใช้งานในเครื่องจักรอุตสาหกรรมและเครื่องจักรเคลื่อนที่', groups:'กลุ่มสินค้า', click:'คลิกการ์ดเพื่อดูรายละเอียด', open:'เปิดรายละเอียด', detail:'รายละเอียดสินค้า', productFamily:'กลุ่มสินค้า', modelSeries:'รุ่น / ซีรีส์', fit:'การใช้งาน', moq:'ขั้นต่ำในการสั่งซื้อ', fob:'ราคา FOB', source:'แหล่งอ้างอิง', request:'ขอใบเสนอราคา', email:'สอบถามทางอีเมล', onRequest:'สอบถามเพิ่มเติม', notProvided:'ไม่มีข้อมูล', products:'สินค้า', actual:'ภาพสินค้าจริง', representative:'ภาพตัวแทน', factory:'ส่งตรงจากโรงงาน' },
  tr: { all:'Tümü', pumps:'Hidrolik pompalar', valves:'Hidrolik valfler', solenoid:'Solenoid valfler', pneumatic:'Pnömatik valfler', cylinders:'Silindirler ve aktüatörler', component:'komponent', application:'endüstriyel ve mobil makine uygulamaları', groups:'ürün grupları', click:'Detay için karta tıklayın', open:'Detayı aç', detail:'Ürün detayı', productFamily:'Ürün ailesi', modelSeries:'Model / seri', fit:'Uygulama', moq:'Minimum sipariş', fob:'FOB fiyatı', source:'Kaynak referansı', request:'Teklif isteyin', email:'E-posta ile ürün talebi', onRequest:'Talep üzerine', notProvided:'Belirtilmedi', products:'Ürünler', actual:'GERÇEK ÜRÜN GÖRSELİ', representative:'TEMSİLİ GÖRSEL', factory:'Fabrikadan doğrudan' },
  vi: { all:'Tất cả', pumps:'Bơm thủy lực', valves:'Van thủy lực', solenoid:'Van điện từ', pneumatic:'Van khí nén', cylinders:'Xi lanh và bộ chấp hành', component:'linh kiện', application:'ứng dụng cho máy công nghiệp và máy di động', groups:'nhóm sản phẩm', click:'Nhấp vào thẻ để xem chi tiết', open:'Mở chi tiết', detail:'Chi tiết sản phẩm', productFamily:'Nhóm sản phẩm', modelSeries:'Model / dòng', fit:'Ứng dụng', moq:'Số lượng tối thiểu', fob:'Giá FOB', source:'Nguồn tham chiếu', request:'Yêu cầu báo giá', email:'Hỏi sản phẩm qua email', onRequest:'Theo yêu cầu', notProvided:'Chưa cung cấp', products:'Sản phẩm', actual:'HÌNH ẢNH SẢN PHẨM THỰC', representative:'HÌNH ẢNH ĐẠI DIỆN', factory:'Trực tiếp từ nhà máy' },
  id: { all:'Semua', pumps:'Pompa hidrolik', valves:'Katup hidrolik', solenoid:'Katup solenoid', pneumatic:'Katup pneumatik', cylinders:'Silinder dan aktuator', component:'komponen', application:'aplikasi mesin industri dan bergerak', groups:'kelompok produk', click:'Klik kartu untuk melihat detail', open:'Buka detail', detail:'Detail produk', productFamily:'Keluarga produk', modelSeries:'Model / seri', fit:'Aplikasi', moq:'Jumlah minimum', fob:'Harga FOB', source:'Referensi sumber', request:'Minta penawaran', email:'Pertanyaan produk melalui email', onRequest:'Sesuai permintaan', notProvided:'Tidak tersedia', products:'Produk', actual:'GAMBAR PRODUK ASLI', representative:'GAMBAR REPRESENTATIF', factory:'Langsung dari pabrik' }
};
const productUi = (language) => PRODUCT_UI[language] || PRODUCT_UI.en;
const PROCESS_FAMILY_LABELS = { en:'Process Control Valves', es:'Válvulas de control de proceso', pt:'Válvulas de controle de processo', fr:'Vannes de régulation', ru:'Регулирующая арматура', it:'Valvole di regolazione', de:'Stellventile', nl:'Regelkleppen', ar:'صمامات التحكم في العمليات', ko:'공정 제어 밸브', ja:'プロセス制御弁', hi:'प्रोसेस कंट्रोल वाल्व', th:'วาล์วควบคุมกระบวนการ', tr:'Proses kontrol vanaları', vi:'Van điều khiển quá trình', id:'Katup kontrol proses' };
const INSTRUMENT_FAMILY_LABELS = { en:'Industrial Instruments', es:'Instrumentación industrial', pt:'Instrumentação industrial', fr:'Instrumentation industrielle', ru:'Промышленные приборы', it:'Strumentazione industriale', de:'Industrielle Messtechnik', nl:'Industriële instrumentatie', ar:'أجهزة القياس الصناعية', ko:'산업용 계측기', ja:'産業用計測器', hi:'औद्योगिक उपकरण', th:'เครื่องมือวัดอุตสาหกรรม', tr:'Endüstriyel enstrümantasyon', vi:'Thiết bị đo công nghiệp', id:'Instrumentasi industri' };
const BRAND_ROW = { en:'Brand', es:'Marca', pt:'Marca', fr:'Marque', ru:'Бренд', it:'Marca', de:'Marke', nl:'Merk', ar:'العلامة', ko:'브랜드', ja:'ブランド', hi:'ब्रांड', th:'แบรนด์', tr:'Marka', vi:'Thương hiệu', id:'Merek' };
const LEAD_TIME_LABELS = { en:'Lead time', es:'Plazo de entrega', pt:'Prazo de entrega', fr:'Délai de livraison', ru:'Срок поставки', it:'Tempi di consegna', de:'Lieferzeit', nl:'Levertijd', ar:'مدة التوريد', ko:'리드타임', ja:'納期', hi:'लीड टाइम', th:'ระยะเวลาส่งมอบ', tr:'Teslim süresi', vi:'Thời gian giao hàng', id:'Waktu pengiriman' };
const leadTimeLabel = (language) => LEAD_TIME_LABELS[language] || LEAD_TIME_LABELS.en;
// Sentences that embed the model or the family name cannot be matched by the dictionary pass, so they are
// written per language here and filled in at render time.
const DETAIL_FAQ_CONFIRM = {
  en: 'How do I confirm {model}?',
  es: '¿Cómo confirmo {model}?',
  pt: 'Como confirmo {model}?',
  it: 'Come confermo {model}?',
  de: 'Wie bestätige ich {model}?',
  ar: 'كيف أتحقق من {model}؟'
};
const HUB_LINK_LABEL = {
  en: 'Open the full {family} catalog',
  es: 'Ver el catálogo completo de {family}',
  pt: 'Ver o catálogo completo de {family}',
  it: 'Apri il catalogo completo di {family}',
  de: 'Gesamter Katalog: {family}',
  ar: 'فتح كتالوج {family} الكامل'
};
const CARD_VIEW_ALL = {
  en: 'View all {n} models',
  es: 'Ver los {n} modelos',
  pt: 'Ver os {n} modelos',
  it: 'Vedi tutti i {n} modelli',
  de: 'Alle {n} Modelle ansehen',
  ar: 'عرض كل {n} طرازات'
};
const MORE_WORD = { en: 'more', es: 'más', pt: 'mais', it: 'altri', de: 'weitere', ar: 'إضافية' };
const ALL_MODELS_LABEL = {
  en: 'All {n} models',
  es: 'Los {n} modelos',
  pt: 'Os {n} modelos',
  it: 'Tutti i {n} modelli',
  de: 'Alle {n} Modelle',
  ar: 'كل {n} طرازًا'
};
const ALL_MODELS_EM = { en: 'in this view.', es: 'en esta vista.', pt: 'nesta vista.', it: 'in questa vista.', de: 'in dieser Ansicht.', ar: 'في هذا العرض.' };
// Catalog values arrive pre-labelled ("Min. Order: 1 Piece"), so a fixed "Label: value" template would
// print the label twice. The rows and pills below show the label once and keep the value on its own.
const bareTerm = (value) => {
  const text = String(value || '').trim();
  const index = text.search(/[:：]/);
  return index > -1 ? text.slice(index + 1).trim() : text;
};
const BRAND_LABELS = { en:'Brands we supply', es:'Marcas que suministramos', pt:'Marcas que fornecemos', fr:'Marques que nous fournissons', ru:'Поставляемые бренды', it:'Marchi che forniamo', de:'Marken, die wir liefern', nl:'Merken die wij leveren', ar:'العلامات التي نورّدها', ko:'공급 브랜드', ja:'取扱ブランド', hi:'हम जो ब्रांड आपूर्ति करते हैं', th:'แบรนด์ที่เราจัดหา', tr:'Tedarik ettiğimiz markalar', vi:'Thương hiệu chúng tôi cung cấp', id:'Merek yang kami sediakan' };

function FamilyBrandStrip({ family, language, compact, activeBrand }) {
  const brands = familyBrands[family];
  if (!brands || !brands.length) return null;
  const base = `/products?family=${encodeURIComponent(family)}`;
  const active = String(activeBrand || '').toLowerCase();
  return <div className={compact ? 'family-brands compact' : 'family-brands'}><span className="family-brands-label">{BRAND_LABELS[language] || BRAND_LABELS.en}</span><span className="family-brand-list">{brands.map((brand) => { const isActive = active === brand.toLowerCase(); const to = isActive ? base : `${base}&brand=${encodeURIComponent(brand)}`; return <Link className={isActive ? 'brand-chip active' : 'brand-chip'} key={brand} to={to} aria-current={isActive ? 'true' : undefined} title={isActive ? 'Show all brands' : `Show ${brand} products`}>{brand}{isActive ? ' ×' : ''}</Link>; })}</span></div>;
}

const localizedFamilyLabel = (family, language) => { if(family==='Air Springs') return ({es:'Fuelles de suspensión neumática',de:'Luftfedern',it:'Molle ad aria',pt:'Molas pneumáticas',ar:'نوابض هوائية'})[language] || family; const ui = productUi(language); return ({ All:ui.all, Pumps:ui.pumps, Valves:ui.valves, 'Solenoid Valves':ui.solenoid, 'Pneumatic Valves':ui.pneumatic, Cylinders:ui.cylinders, 'Process Control Valves': PROCESS_FAMILY_LABELS[language] || PROCESS_FAMILY_LABELS.en, 'Industrial Instruments': INSTRUMENT_FAMILY_LABELS[language] || INSTRUMENT_FAMILY_LABELS.en }[family] || familyLabel(family)); };
const localizeProduct = (item, language) => { const ui = productUi(language); if (language === 'en') return item; if(language==='es' && item.family==='Air Springs') return {...item,name:'Fuelle de suspensión neumática',fit:'Suspensión neumática'}; if(language==='es' && /^(ASCO )?G551A001MS$/i.test(item.model)) return {...item,name:'Electroválvula ASCO G551A001MS',fit:'Control de actuadores neumáticos'}; return { ...item, name: `${localizedFamilyLabel(item.family, language)} · ${item.model} ${ui.component}`, fit: ui.application }; };
const originalTextNodes = new WeakMap();
const originalAttributes = new WeakMap();
// Headings are translated as one sentence and then split back over their lines; these two maps keep the
// heading nodes out of the word-level pass and remember each heading's English source.
const headingTextNodes = new WeakSet();
const headingSource = new WeakMap();

// Downscale an uploaded photo in the browser before sending. Phone photos are often
// 4–8 MB, which exceeds the serverless body limit, so we resize to 1600 px JPEG.
async function prepareAttachment(file) {
  if (!file || !file.size) return null;
  if (!file.type.startsWith('image/')) return { error: 'UNSUPPORTED' };
  if (file.size > 20 * 1024 * 1024) return { error: 'TOO_LARGE' };
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return { error: 'UNSUPPORTED' };
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
  return { name: `${file.name.replace(/\.[^.]+$/, '') || 'photo'}.jpg`, type: 'image/jpeg', data: dataUrl.split(',')[1] };
}

const RFQ_MAX = 12000;
function requestSummary(data, spanish = false) {
  const esLabels = {Company:'Empresa', Contact:'Contacto', Email:'Correo', Phone:'Teléfono', Destination:'Destino', Request:'Solicitud', Quantity:'Cantidad'};
  const labels = [['Company',data.company],['Contact',data.name],['Email',data.email],['Phone',data.phone],['Destination',data.destination],['Request',data.product],['Quantity',data.quantity && data.quantity!=='See line items' ? data.quantity : '']];
  return [...labels.filter(([,v])=>String(v||'').trim()).map(([k,v])=>(spanish ? esLabels[k] : k)+': '+String(v).trim()),'',data.message || ''].join('\n').trim();
}
function InquiryModal({ product, onClose, copy = COPY.en }) {
  const spanish = copy === COPY.es || (typeof document !== 'undefined' && location.pathname.startsWith('/es/'));
  const dialogRef = React.useRef(null);
  const dismiss = React.useRef(onClose);
  dismiss.current = onClose;
  useEffect(() => {
    const box = dialogRef.current;
    const trigger = document.activeElement;
    const focusFirst = () => (box.querySelector('input[name="name"]') || box.querySelector('button'))?.focus();
    const contain = e => { if (!box.contains(e.target)) focusFirst(); };
    const handle = e => {
      if (e.key === 'Escape') { e.preventDefault(); dismiss.current(); return; }
      if (e.key !== 'Tab') return;
      const list = Array.from(box.querySelectorAll('button,a[href],input,textarea,select')).filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    focusFirst();
    document.addEventListener('focusin', contain);
    document.addEventListener('keydown', handle);
    return () => {
      document.removeEventListener('focusin', contain);
      document.removeEventListener('keydown', handle);
      if (trigger?.isConnected) trigger.focus();
    };
  }, []);
  const [copyStatus,setCopyStatus]=useState('');
  const [manualCopy,setManualCopy]=useState('');
  const copySingle = async ev=>{
    const fields=Object.fromEntries(new FormData(ev.currentTarget.form).entries());
    if (product?.family === 'Air Springs' && isPlaceholderModel(fields.product)) fields.product = product.name;
    const summary=requestSummary(fields, spanish);
    if(!summary){setCopyStatus(spanish ? 'Indique el modelo y la cantidad.' : 'Enter the model and quantity first.');return;}
    try{await navigator.clipboard.writeText(summary);setCopyStatus(spanish ? 'Consulta copiada. Adjunte las fotos por separado.' : 'Copied. Attach any photos separately.');}
    catch{setManualCopy(summary);setCopyStatus(spanish ? 'Seleccione y copie los datos que aparecen a continuación.' : 'Select the details below and copy them.');}
  };
  const [status, setStatus] = useState('idle');
  useEffect(() => { trackEvent('inquiry_form_open'); }, []);
  const [failure, setFailure] = useState('');
  const [reference, setReference] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(form.entries());
    const file = form.get('attachment');
    delete data.attachment;
    data.page = `${window.location.pathname}${window.location.search}`;
    if (!String(data.message||'').trim() || String(data.message).trim().length>RFQ_MAX) {
      setFailure('MESSAGE');setStatus('error');return;
    }
    if (file && file.size) {
      try {
        const attachment = await prepareAttachment(file);
        if (!attachment?.data || attachment.data.length>3800000) throw new Error('photo');
        data.attachment=attachment;
      } catch {
        setFailure('PHOTO');setStatus('error');return;
      }
    }
    try {
      const response = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.ok !== true || payload.status!=='accepted' || !payload.reference || payload.reference==='ignored') {
        trackEvent('inquiry_error');
        setStatus('error');
        setFailure(response.status === 503 ? 'MAIL_NOT_CONFIGURED' : payload.error || 'DELIVERY_FAILED');
        return;
      }
      setReference(payload.reference || '');
      setStatus('sent');
      try { trackEvent('generate_lead', { has_product: Boolean(data.product), has_attachment: Boolean(data.attachment) }); } catch { /* Delivery is independent of analytics. */ }
    } catch {
      trackEvent('inquiry_error');
      setStatus('error');
      setFailure('NETWORK');
    }
  };
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Inquiry${product?.model ? ` for ${product.model}` : ''}`)}&body=${encodeURIComponent('Model:\nQuantity:\nDestination:\n')}`;
  const whatsappHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(spanish?"Hola, quisiera cotizar "+(product?.model || product?.name || ""):`Hello SUNSHINE PARTS, I would like a quotation${product?.model ? ` for ${product.model}` : ''}.`)}`;
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section ref={dialogRef} style={{maxHeight:"90dvh",overflowY:"auto",overscrollBehavior:"contain"}} className="modal" role="dialog" aria-modal="true" aria-labelledby="inquiry-title">
      <button className="icon-button modal-close" onClick={onClose} aria-label={spanish?"Cerrar consulta":"Close inquiry"}><X size={20} /></button>
      <div className="modal-kicker">{spanish?"CONSULTA":"PRODUCT INQUIRY"} / {product?.model || product?.name || (spanish?'Consulta general':'GENERAL REQUEST')}</div>
      <h2 id="inquiry-title">{spanish?"Solicitar cotización":copy.inquiryTitle}</h2>
      {status === 'sent' ? <div className="success-state"><ShieldCheck size={34} /><h3>{spanish?"Consulta enviada":"Inquiry submitted"}</h3><p>{spanish?"Guarde la referencia ":"Keep your reference "}<strong>{reference}</strong>{spanish?" para el seguimiento.":" for follow-up."}</p><a style={{textDecoration:'underline'}} href={'mailto:'+CONTACT_EMAIL+'?subject='+encodeURIComponent('Additional files '+reference)}>{spanish?"Enviar fotos o planos ↗":"Email photos or drawings ↗"}</a><p className="muted-small">{spanish?"Para continuar por WhatsApp, indique la misma referencia.":"Need a faster answer? Message us on WhatsApp with the same model number."}</p><div className="success-actions"><button className="button primary" onClick={onClose}>{spanish?"Cerrar":"Close"} <ArrowUpRight size={16} /></button><a className="button whatsapp" href={whatsappHref} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a></div></div> : <form onSubmit={submit} className="inquiry-form" onChange={()=>{setCopyStatus('');setManualCopy('');if(status==='error')setStatus('idle');}}>
        <input type="hidden" name="product" value={product?.model || ''} /><input type="hidden" name="sourceTitle" value={product?.sourceTitle || product?.name || ''} />
        <div className="form-grid"><label>{spanish?"Nombre":"Name"}<input name="name" autoComplete="name" required placeholder={spanish?"Nombre":"Your name"} /></label><label>{spanish?"Empresa":"Company"}<input name="company" autoComplete="organization" placeholder={spanish?"Empresa":"Company name"} /></label></div>
        <div className="form-grid"><label>{spanish?"Correo de empresa":"Work email"}<input name="email" autoComplete="email" type="email" required placeholder="you@company.com" /></label><label>{spanish?"WhatsApp o teléfono":"WhatsApp / phone"}<input name="phone" type="tel" autoComplete="tel" placeholder={spanish?"Prefijo y número":"Country code + number"} /></label></div>
        <div className="form-grid"><label>{spanish?"Cantidad":"Quantity"}<input name="quantity" placeholder={spanish?"Ej. 2 unidades":"e.g. 2 pcs"} /></label><label>{spanish?"Destino":"Destination"}<input name="destination" placeholder={spanish?"País o puerto":"Country / port"} /></label></div>
        <label>{spanish?"Requisitos":"Requirement"}<textarea name="message" defaultValue={product?.draft || ''} required rows="4" placeholder={spanish?"Referencia, aplicación y fecha solicitada…":"Machine model, part number, application, target delivery..."}></textarea></label>
        <label className="upload-box"><Upload size={18} /><span>{spanish?"Adjuntar foto de la placa o del producto":"Attach nameplate or product photo"} <small>{spanish?"JPG, PNG o WEBP · Un archivo de hasta 20 MB · Ajuste automático":"JPG, PNG or WEBP · one file · up to 20 MB · resized automatically"}</small></span><input name="attachment" type="file" accept="image/jpeg,image/png,image/webp" /></label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp-field" aria-hidden="true" />
        {status === 'error' && <div className="form-error" role="alert"><strong>{spanish?"No se ha confirmado el envío.":"Delivery has not been confirmed."}</strong>{spanish?<p>{failure==='PHOTO'?'Adjunte una imagen más pequeña o quite el archivo.':failure==='MESSAGE'?'Escriba su solicitud en un máximo de 12 000 caracteres.':'Inténtelo de nuevo o envíe su consulta por correo o WhatsApp.'}</p>:failure==='PHOTO'?<p>The photo could not be attached. Choose a smaller JPG or remove the file before retrying.</p>:failure==='MESSAGE'?<p>Enter a requirement of up to 12,000 characters. Email longer lists as a file.</p>:failure === 'MAIL_NOT_CONFIGURED' ? <p className="muted-small">Copy the request below, then paste it into your email or WhatsApp. Attach any photo separately.</p> : <p className="muted-small">Please retry, or send the model, quantity and destination by email or WhatsApp.</p>}<div className="form-error-actions"><a className="button secondary" href={mailtoHref}>{spanish?"Enviar por correo":"Email instead"} <ArrowUpRight size={15} /></a><a className="button whatsapp" href={whatsappHref} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a></div></div>}
        <button type="submit" className="button primary" disabled={status === 'sending'}>{status === 'sending' ? (spanish?'Enviando…':'Sending…') : (spanish?'Enviar consulta':'Send inquiry')} <ArrowUpRight size={16} /></button>
        <button type="button" style={{background:'none',border:0,padding:'8px',fontWeight:700,color:'#174568',textDecoration:'underline',cursor:'pointer'}} onClick={copySingle}>{spanish?"Copiar consulta":"Copy inquiry details"}</button>
        {copyStatus && <span role="status">{copyStatus}</span>}
        {manualCopy && <textarea rows={5} readOnly aria-label="Inquiry details" value={manualCopy} onFocus={e=>e.currentTarget.select()}/>} 
      </form>}
    </section>
  </div>;
}

function WeChatModal({ onClose }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(WECHAT_LINK);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="modal wechat-modal" role="dialog" aria-modal="true" aria-labelledby="wechat-title">
      <button className="icon-button modal-close" onClick={onClose} aria-label="Close WeChat"><X size={20} /></button>
      <div className="modal-kicker">WECHAT / SUNSHINE PARTS</div>
      <h2 id="wechat-title">Chat with us on WeChat</h2>
      <div className="wechat-body">
        <img className="wechat-qr" src={WECHAT_QR} alt="SUNSHINE PARTS WeChat QR code" width="260" height="260" />
        <div className="wechat-steps">
          <p>Scan the code in WeChat to open a direct chat. Send the model number, quantity and destination — we answer with a quotation, usually within one working day.</p>
          <ol>
            <li>Open WeChat, tap “+” and choose Scan</li>
            <li>Scan the code, then tap Add or Send message</li>
            <li>On phone: long-press the code and pick “Scan QR code”</li>
          </ol>
          <div className="wechat-actions">
            <a className="button wechat" href={WECHAT_LINK} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Open in WeChat</a>
            <button type="button" className="button secondary" onClick={copyLink}>{copied ? 'Link copied' : 'Copy link'}</button>
          </div>
          <p className="muted-small">WeChat is most used by buyers in Asia, the Middle East and Africa. Buyers in Europe and the Americas usually reply faster on WhatsApp.</p>
        </div>
      </div>
    </section>
  </div>;
}

function SiteHeader({ language, setLanguage, t, onProductQuote, productMessage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [wechatOpen, setWechatOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const activeLanguage = LANGUAGES.find(([code]) => code === language) || LANGUAGES[0];
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);
  const nav = [['/', t.home], ['/about', t.about], ['/products', t.products], ['/solutions', t.solutions], ['/industries', 'Industries'], ['/cases', 'RFQ Examples'], ['/certifications', 'Documents'], ['/contact', t.contact]];
  return <><div className="language-strip" aria-label="Language selector"><div className="language-select"><button type="button" className="language-current" aria-haspopup="listbox" aria-expanded={langOpen} onClick={() => setLangOpen((value) => !value)}><span className={`language-flag flag-${activeLanguage[0]}`} aria-hidden="true"><span>{activeLanguage[1]}</span></span><span className="language-current-label">{activeLanguage[2]}</span><ChevronDown size={14} /></button>{langOpen && <div className="language-menu" role="listbox" aria-label="Choose a language">{LANGUAGES.map(([code, flag, label]) => <button type="button" key={code} role="option" aria-selected={language === code} className={language === code ? 'language-option active' : 'language-option'} onClick={() => { setLanguage(code); setLangOpen(false); }}><span className={`language-flag flag-${code}`} aria-hidden="true"><span>{flag}</span></span><span>{label}</span></button>)}</div>}</div><span className="language-hint">6 languages · machine-assisted translation</span></div><div className="top-contact"><div className="top-contact-inner"><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp: +86 133 8223 0654</a><a href={`mailto:${CONTACT_EMAIL}`}>Email: {CONTACT_EMAIL}</a></div></div><header className="site-header reference-header"><Link className="reference-brand" to="/"><img className="company-logo" src="/assets/images/sunshine-parts-mark.webp" width="128" height="92" alt="SUNSHINE PARTS logo" /><span className="brand-wordmark"><em>SUNSHINE</em> PARTS</span></Link><button type="button" className="menu-button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? <X size={24} /> : <Menu size={24} />}</button><nav className={menuOpen ? 'nav-links open' : 'nav-links'}>{nav.map(([href,label]) => href === '/products' ? <div key={href} className={`nav-products-wrap ${productsOpen ? 'open' : ''}`}><button type="button" className={location.pathname.startsWith('/products') ? 'nav-products-trigger active' : 'nav-products-trigger'} onClick={() => setProductsOpen((value) => !value)}>{label}<span className="nav-chevron">⌄</span></button><div className="products-dropdown">{families.slice(1).map((family) => <Link key={family} className="product-dropdown-link" aria-label={`Open ${familyLabel(family)} products`} to={`/products?family=${encodeURIComponent(family)}`} onClick={() => { setProductsOpen(false); setMenuOpen(false); }}>{familyLabel(family)}<ArrowUpRight size={16} /></Link>)}</div></div> : false ? <div key={href} className={`nav-products-wrap discover-wrap ${discoverOpen ? 'open' : ''}`}><button type="button" className={location.pathname.startsWith('/industries') || location.pathname.startsWith('/cases') || location.pathname.startsWith('/certifications') ? 'nav-products-trigger active' : 'nav-products-trigger'} onClick={() => setDiscoverOpen((value) => !value)}>{label}<span className="nav-chevron">⌄</span></button><div className="products-dropdown discover-dropdown"><Link className="product-dropdown-link" to="/industries" onClick={() => { setDiscoverOpen(false); setMenuOpen(false); }}>Industries<ArrowUpRight size={16} /></Link><Link className="product-dropdown-link" to="/cases" onClick={() => { setDiscoverOpen(false); setMenuOpen(false); }}>Cases<ArrowUpRight size={16} /></Link><Link className="product-dropdown-link" to="/certifications" onClick={() => { setDiscoverOpen(false); setMenuOpen(false); }}>Certifications<ArrowUpRight size={16} /></Link></div></div> : <Link key={href} className={location.pathname === href ? 'active' : ''} to={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}<Link to="/quote" className="nav-cta" onClick={event => { setMenuOpen(false); if(onProductQuote){event.preventDefault();onProductQuote();} }}>{language === 'en' ? (onProductQuote?'Quote this item':'Project RFQ') : t.quote} <ArrowUpRight size={15} /></Link></nav></header><div className="global-float-actions"><button type="button" className="global-inquiry-float" onClick={() => onProductQuote ? onProductQuote() : navigate('/quote')}><Upload size={16} /> Inquiry</button><a className="global-whatsapp-float" href={`https://wa.me/${WHATSAPP}?text=${productMessage || "Hello%20SUNSHINE%20PARTS%2C%20I%20would%20like%20a%20quotation."}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a><button type="button" className="global-wechat-float" onClick={() => { setWechatOpen(true); trackEvent('wechat_open', { page: typeof window !== 'undefined' ? window.location.pathname : '' }); }}><MessageCircle size={16} /> WeChat</button></div>{wechatOpen && <WeChatModal onClose={() => setWechatOpen(false)} />}</>;
}

function AboutPage({ language, setLanguage, t }) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const timeline = [['Catalog foundation','A structured catalog for hydraulic and pneumatic components.'],['Local image library','Product images are stored locally and grouped to reduce repeated displays.'],['Model-led sourcing','Requests are organized around model, application, quantity and destination.'],['Direct inquiry route','Buyers can move from product discovery to quotation and WhatsApp contact.']];
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="about-page"><section className="about-hero"><div><div className="eyebrow amber"><span></span> ABOUT SUNSHINE PARTS</div><h1>A practical source for<br /><em>global machinery buyers.</em></h1><p>Sunshinepower (Wuxi) Co., Ltd. supplies hydraulic and pneumatic components for machinery buyers, maintenance teams and distributors.</p><div className="about-hero-tags"><Link to="/products?family=Pumps">PUMPS <ArrowUpRight size={14} /></Link><Link to="/products?family=Valves">VALVES <ArrowUpRight size={14} /></Link><Link to="/products?family=Cylinders">CYLINDERS <ArrowUpRight size={14} /></Link></div><button className="button primary" onClick={() => navigate('/quote')}>{t.quote} <ArrowUpRight size={17} /></button></div><div className="about-hero-panel"><div className="about-panel-mark"><Boxes size={32} /></div><b>Built around the part you need.</b><p>Model matching, product images and direct inquiry support for practical B2B sourcing.</p></div></section><section className="about-story"><div className="about-story-title"><div className="eyebrow amber"><span></span> OUR APPROACH</div><h2>Clear information.<br /><em>Better sourcing.</em></h2></div><div className="about-story-copy"><p>We help buyers move from a product family or model number to a focused component request. The catalog is organized for fast discovery, while each product route keeps the model, image, source information and inquiry path together.</p><p>For replacement, maintenance or project sourcing, send the model, application, quantity and destination. We will use the available product information to help clarify the next step.</p></div></section><section className="about-metrics"><div><b>LOCAL</b><span>PRODUCT IMAGES</span></div><div><b>MODEL</b><span>DIRECT MATCHING</span></div><div><b>GLOBAL</b><span>INQUIRY ROUTE</span></div></section><section className="about-journey"><div className="about-section-heading"><div className="eyebrow amber"><span></span> OUR WORKFLOW</div><h2>From discovery<br /><em>to quotation.</em></h2></div><div className="about-timeline">{timeline.map(([title,body],index) => <article key={title}><span>0{index+1}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</div></section><section className="about-factory"><div className="about-factory-copy"><div className="eyebrow amber"><span></span> PRODUCTION WORKFLOW</div><h2>See the supply route<br /><em>behind the catalog.</em></h2><p>The production-line video shows the industrial workflow context behind our component sourcing service. Use the catalog and inquiry route to identify the model you need.</p><button className="button primary" onClick={() => navigate('/products')}>{t.explore} <ArrowUpRight size={17} /></button></div><div className="about-factory-video"><video src="/assets/videos/production-line.mp4" autoPlay muted loop playsInline preload="metadata" aria-label="SUNSHINE PARTS production workflow" /></div></section><section className="about-support"><div><div className="eyebrow amber"><span></span> BUYER SUPPORT</div><h2>Bring the model,<br /><em>we organize the route.</em></h2></div><div className="about-support-grid"><article><h3>Model or photo</h3><p>Send a part number, nameplate photo or product image.</p></article><article><h3>Quantity &amp; destination</h3><p>Include quantity and destination for a more useful quotation path.</p></article><article><h3>Direct contact</h3><p>Use email or WhatsApp when the requirement is ready.</p></article></div></section><section className="about-faq"><div className="eyebrow amber"><span></span> FAQ</div><h2>Questions before<br /><em>you inquire?</em></h2><div className="about-faq-list"><details><summary>What information should I send?</summary><p>Send the model or part number, quantity, destination and application. A nameplate photo helps with matching.</p></details><details><summary>Can I search by product family?</summary><p>Yes. Use the Products page to filter Pumps, Valves, Solenoid Valves, Pneumatic Valves and Cylinders.</p></details><details><summary>How do I request a quotation?</summary><p>Open the inquiry page, email wxldpack@gmail.com or contact SUNSHINE PARTS on WhatsApp.</p></details></div></section><section className="about-cta"><div><div className="eyebrow amber"><span></span> WORK WITH SUNSHINE PARTS</div><h2>Ready to identify<br /><em>your component?</em></h2></div><div><p>Start with a model, a photo or an application detail. We will help organize the next sourcing step.</p><button className="button primary" onClick={() => setSelected({ model:'', name:'General sourcing request' })}>{t.open} <ArrowUpRight size={17} /></button></div></section></main>{selected && <InquiryModal product={selected} copy={t} onClose={() => setSelected(null)} />}</div>;
}

function DiscoveryPage({ type, language, setLanguage, t }) {
  const navigate = useNavigate();
  const data = {
    industries: { kicker:'INDUSTRIES', title:'Components for', accent:'working machines.', text:'Hydraulic and pneumatic sourcing routes organized around the equipment, system and application you support.', cards:[['Construction equipment','Pumps, valves and cylinders for excavators, mobile machinery and repair programs.'],['Industrial systems','Valves, actuators and air-control components for industrial equipment and automation.'],['Maintenance & distribution','Model-led replacement sourcing for maintenance teams and component distributors.']] },
    cases: { kicker:'CASES', title:'Sourcing routes that', accent:'start with the model.', text:'Practical examples of how a product image, model number and application detail become a focused component inquiry.', cards:[['Model replacement','Identify a replacement route from a model number or nameplate image.'],['Catalog discovery','Use the product family, image and source information to narrow the right component.'],['Export inquiry','Move from quantity and destination details to a direct quotation conversation.']] },
    certifications: { kicker:'CERTIFICATIONS & QUALITY', title:'Information you can', accent:'verify before inquiry.', text:'We keep product information, source references and inquiry details together so buyers can review the route before requesting a quotation.', cards:[['Product traceability','Catalog records retain source titles, source links and product image references.'],['Specification confirmation','MOQ, price and final technical fit are confirmed for the selected model.'],['Buyer review','Share a nameplate photo or application detail when the exact component needs confirmation.']] }
  }[type];
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="discovery-page"><section className="discovery-hero"><div className="eyebrow amber"><span></span> {data.kicker}</div><h1>{data.title}<br /><em>{data.accent}</em></h1><p>{data.text}</p><div className="discovery-actions"><button className="button primary" onClick={() => navigate('/quote')}>{t.quote} <ArrowUpRight size={17} /></button><button className="button secondary" onClick={() => navigate('/products')}>{t.explore} <ArrowUpRight size={17} /></button></div></section><section className="discovery-grid">{data.cards.map(([heading, body]) => <article key={heading}><div className="discovery-card-icon"><Boxes size={24} /></div><h2>{heading}</h2><p>{body}</p></article>)}</section><section className="discovery-bottom"><div><div className="eyebrow amber"><span></span> SUNSHINE PARTS</div><h2>Bring the model.<br /><em>Start the conversation.</em></h2></div><button className="button primary" onClick={() => navigate('/quote')}>{t.open} <ArrowUpRight size={17} /></button></section></main></div>;
}

function StandalonePage({ type, language, setLanguage, t }) {
  const navigate = useNavigate();
  const pageData = {
    about: { kicker:'ABOUT SUNSHINE PARTS', title:'A practical source for', accent:'global machinery buyers.', text:'Sunshinepower (Wuxi) Co., Ltd. supplies hydraulic and pneumatic components for machinery buyers, maintenance teams and distributors.', cards:[['What we supply','Hydraulic pumps, valves, solenoid valves, pneumatic valves, cylinders and actuators.'],['How we work','Start with a model, application or nameplate photo. We organize the request around the component you actually need.'],['Where we help','Construction equipment, mobile machinery, industrial systems, automation and maintenance sourcing.']] },
    products: { kicker:'PRODUCT SYSTEMS', title:'Find the component', accent:'behind the machine.', text:'Browse the SUNSHINE PARTS range by product family. Each category opens a focused route to models, images and direct inquiry.', cards:families.slice(1).map((family) => [family, `Explore ${family.toLowerCase()} models and request a quotation.`]) },
    solutions: { kicker:'APPLICATION SOLUTIONS', title:'Match the part to', accent:'the application.', text:'Send a model number, photo, operating condition or machine detail. We help organize the right sourcing route before quotation.', cards:[['Model matching','Use a model or nameplate photo to narrow the product route.'],['OEM & aftermarket','Support for replacement, maintenance and project sourcing conversations.'],['Export inquiry','Share quantity and destination for a focused quotation request.']] },
    discover: { kicker:'DISCOVER SUNSHINE PARTS', title:'More clarity in', accent:'every inquiry.', text:'Use the catalog, product images and factory workflow to understand the route from product discovery to supplier contact.', cards:[['1,431 catalog records','A searchable starting point for hydraulic and pneumatic component sourcing.'],['Local product images','Product visuals are stored with the catalog and grouped to avoid repeated displays.'],['Direct supplier contact','Move from a model or application detail to a direct inquiry.']] },
    contact: { kicker:'CONTACT SUNSHINE PARTS', title:'Tell us what', accent:'you need.', text:'Send a part number, quantity, destination or nameplate photo. Our inquiry route is built for practical B2B sourcing.', cards:[['Email','wxldpack@gmail.com'],['WhatsApp','+86 133 8223 0654'],['Next step','Open an inquiry and include the model, quantity and application.']] }
  }[type] || {};
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="standalone-page"><section className="standalone-hero"><div className="eyebrow amber"><span></span> {pageData.kicker}</div><h1>{pageData.title}<br /><em>{pageData.accent}</em></h1><p>{pageData.text}</p><div className="standalone-actions"><Link className="button primary" to={type === 'products' ? '/products' : '/quote'}>{type === 'products' ? t.explore : t.quote} <ArrowUpRight size={17} /></Link><button className="button secondary" onClick={() => navigate('/quote')}>{t.quote} <MessageCircle size={17} /></button></div></section><section className="standalone-grid">{pageData.cards.map(([heading, body]) => <article key={heading}><h2>{heading}</h2><p>{body}</p>{type === 'products' && <button className="text-action" onClick={() => navigate(`/products?family=${encodeURIComponent(heading)}`)}>View category <ArrowUpRight size={15} /></button>}</article>)}</section></main></div>;
}

// Keep the RFQ in this page's state only. Only send the list to our inquiry endpoint on submit.
const BUYER_PROGRAMS = [
  {id:'distributor',value:'Distributor',title:'Distributor stock',ru:'Поставки для дистрибьюторов',action:'Quote a stock order',hint:'List quantities per SKU and expected reorder frequency. Mark the brands that must stay unchanged.',hintRu:'Укажите количество по каждому артикулу, частоту закупок и позиции без права замены.'},
  {id:'mro',value:'Maintenance',title:'Plant maintenance & MRO',ru:'Ремонт и обслуживание',action:'Quote spare parts',hint:'Add the full nameplate code, voltage and required arrival date. Flag items needed for a shutdown.',hintRu:'Укажите полный код с шильдика, напряжение и дату поставки. Отметьте позиции для планового останова.'},
  {id:'epc',value:'Tender',title:'EPC projects & tenders',ru:'Проекты EPC и тендеры',action:'Prepare a tender RFQ',hint:'Keep the line numbers from your bill of materials. Include the bid deadline, time zone and documents required with the offer.',hintRu:'Сохраните номера строк спецификации. Укажите срок подачи, часовой пояс и необходимые документы.'},
  {id:'oem',value:'OEM production',title:'Equipment manufacturers',ru:'Производители оборудования',action:'Quote a production run',hint:'Separate prototype and production quantities. Include the drawing revision, annual volume and release schedule.',hintRu:'Разделите объёмы для образцов и серии. Укажите ревизию чертежа, годовой объём и график поставок.'}
];

function BuyingOptions({compact=false, russian=false}) {
  return <section className={'buyer-options'+(compact?' buyer-compact':'')} aria-labelledby="buying-options-title">
    <style>{`
      .buyer-options{background:#f1f5f8;color:#132c3b;padding:clamp(30px,4vw,62px) max(5%,calc((100% - 1180px)/2));font-family:Arial,sans-serif}
      .buyer-options .buyer-top{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:22px}
      .buyer-options .buyer-top h2{font-size:clamp(24px,2.6vw,38px);font-weight:700;line-height:1.16;margin:0;letter-spacing:-.035em;text-transform:none;color:#132c3b}
      .buyer-options a{color:#174568;text-decoration:underline;text-underline-offset:4px;font-size:15px;font-weight:700}
      .buyer-options .buyer-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}
      .buyer-options .buyer-entry{min-width:0;display:flex;align-items:flex-start;flex-direction:column;gap:12px;background:white;border:1px solid #d6e0e6;border-radius:10px;padding:clamp(18px,2vw,30px);overflow-wrap:anywhere}
      .buyer-options .buyer-entry h3{font-size:20px;line-height:1.23;letter-spacing:-.02em;margin:0;text-transform:none;color:#102438;border-left:4px solid #f48727;padding-left:12px}
      .buyer-options .buyer-entry p{font-size:16px;color:#455967;margin:0;line-height:1.55;max-width:56ch}
      .buyer-options .buyer-entry a{display:flex;align-items:center;gap:7px;margin-top:auto;min-height:40px}
      .buyer-options .buyer-entry:focus-within,.buyer-options .buyer-entry:hover{border-color:#e18339}
      .buyer-options.buyer-compact{padding-top:28px;padding-bottom:30px}
      .buyer-options.buyer-compact .buyer-entry{gap:6px;padding:18px}
      @media(min-width:1080px){.buyer-options.buyer-compact .buyer-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
      @media(max-width:690px){.buyer-options .buyer-grid{grid-template-columns:1fr}.buyer-options.buyer-compact .buyer-grid{gap:8px}.buyer-options.buyer-compact .buyer-entry{padding:13px 16px;gap:1px}}
    `}</style>
    <div className="buyer-top"><h2 id="buying-options-title">{russian?'Выберите тип закупки':'What are you buying for?'}</h2>
    {compact ? <a href={russian?'/quote#lang=ru':'/solutions'}>{russian?'Запросить цены':'Compare purchasing options'} ↗</a> : <a href="/asco-solenoid-valves">ASCO valve selection ↗</a>}</div>
    <div className="buyer-grid">{BUYER_PROGRAMS.map(p=><article key={p.id} className="buyer-entry">
      <h3>{russian?p.ru:p.title}</h3>
      {!compact && <p>{russian?p.hintRu:p.hint}</p>}
      <a href={'/quote#'+(russian?'lang=ru&':'')+'buyer='+p.id} onClick={()=>trackEvent('procurement_path',{buyer_type:p.id,placement:compact?'homepage':'solutions'})}>{russian?'Запросить цены':p.action} <ArrowUpRight size={16}/></a>
    </article>)}</div>
  </section>;
}

function ProjectRFQ({part, russian, onSingle, switchLanguage, buyer}) {
  const rfqLocation=useLocation();
  const [showDetails,setShowDetails]=useState(false);
  useEffect(()=>{if(rfqLocation.hash==='#documents')setShowDetails(true);},[rfqLocation.hash]);
  const [purchase,setPurchase] = useState(()=>BUYER_PROGRAMS.find(p=>p.id===buyer)?.value || 'Project / one-time');
  const program=BUYER_PROGRAMS.find(p=>p.value===purchase);
  const [deadline,setDeadline]=useState('');
  const [schedule,setSchedule]=useState('');
  const [documents,setDocuments]=useState('');
  const columns = russian ? 'Артикул,Бренд,Количество,Единица,Напряжение или исполнение,Дата поставки,Примечания' : 'Part number,Brand,Quantity,Unit,Voltage or specification,Delivery date,Notes';
  const template='data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF'+columns+'\r\n');
  const [wechat,showWechat] = useState(false);
  const tr = (en,ru) => russian ? ru : en;
  const [list, setList] = useState(part);
  const isFlowRequest = /^Rosemount\s+8750W$/i.test(part);
  const isValveRequest = /^ASCO\b/i.test(part);
  const [firstQty, setFirstQty] = useState('');
  const onePart = !!part && list.trim().split(/\r?\n/)[0].trim()===part.trim();
  const [stage,setStage] = useState('draft');
  const [notice,setNotice] = useState('');
  const [ref,setRef] = useState('');
  const [notes,setNotes] = useState('');
  const [copyNote,setCopyNote] = useState('');
  const [preview,setPreview]=useState(null);
  const [receipt,setReceipt]=useState('');
  const [extraInputs,setExtraInputs]=useState({});
  const reviewRequest=ev=>{
    const form=ev.currentTarget.form;
    const data=makeData(form);
    const file=form.elements.namedItem('attachment')?.files?.[0];
    setPreview({text:requestSummary(data),file:file?.name || ''});
  };
  const lines = list.split(/\r?\n/).map(row=>row.trim()).filter(Boolean);
  const firstRow=lines[0]?.replace(/^\uFEFF/,'').replace(/\t/g,',');
  if(firstRow && /^(?:Part number,Brand,Quantity,Unit,Voltage or specification,Delivery date,Notes|Артикул,Бренд,Количество,Единица,Напряжение или исполнение,Дата поставки,Примечания)$/i.test(firstRow))lines.shift();
  const cleanList = lines.map((row,i)=> i===0 && onePart && firstQty.trim() ? row+' | '+firstQty.trim() : row.replace(/\t/g,' | ')).join('\n');
  const sending = stage === 'sending';
  const makeData = form => {
    const fields = form ? new FormData(form) : null;
    const val = k => String(fields ? (fields.get(k)||'') : (k==='purchase' ? purchase : extraInputs[k] ?? (k==='source' ? 'Specified brand only' : ''))).trim();
    const message = [
      'Procurement: '+val('purchase'),
      'Brand requirements: '+val('source'),
      val('date') && 'Requested delivery: '+val('date'),
      val('reference') && 'Buyer RFQ: '+val('reference'),
      deadline.trim() && 'Quote deadline: '+deadline.trim(),
      schedule.trim() && 'Volume and delivery schedule: '+schedule.trim(),
      documents.trim() && 'Required documents: '+documents.trim(),
      'Parts and quantities ('+lines.length+' lines)',cleanList,
      val('scope') && '8750W supply scope: '+val('scope'),
      val('lineSize') && '8750W line size and connection: '+val('lineSize'),
      val('outputSignal') && '8750W output / mounting: '+val('outputSignal'),
      val('coil') && 'ASCO coil: '+val('coil'),
      val('ports') && 'ASCO port / thread: '+val('ports'),
      notes.trim() && 'Additional requirements: '+notes.trim()
    ].filter(Boolean).join('\n');
    return {product:'Project RFQ / '+purchase+' ('+lines.length+(lines.length===1?' line)':' lines)'),name:val('name'),company:val('company'),email:val('email'),phone:val('phone'),quantity:onePart && lines.length===1 && firstQty.trim() ? firstQty.trim() : 'See line items',destination:val('destination'),message,website:val('website'),page:'/quote'};
  };
  const messageLength=makeData(null).message.length;
  const tooLong=messageLength>RFQ_MAX;
  const copyRequest=async ev=>{
    const d=makeData(ev.currentTarget.form);
    try {
      await navigator.clipboard.writeText(requestSummary(d));
      setCopyNote(tr('Copied. Attach any files separately.','Скопировано. Файлы прикрепите отдельно.'));
    } catch { setPreview({text:requestSummary(d)}); setCopyNote(tr('Select and copy the request above.','Выделите и скопируйте запрос выше.')); }
  };
  async function submit(event){
    event.preventDefault();
    if(sending)return;
    const form = event.currentTarget;
    const data=makeData(form);
    const image=form.elements.namedItem('attachment').files?.[0];
    const fail=text=>{setNotice(text);setStage('error');};
    if(!lines.length || !data.company || !data.name || !data.email || !data.destination)return fail(tr('Enter the items, your contact details and delivery location.','Укажите позиции, контактные данные и место доставки.'));
    if(onePart && !firstQty.trim())return fail(tr('Enter the quantity for the selected part.','Введите количество для выбранной позиции.'));
    if(data.message.length>RFQ_MAX)return fail(tr('Your list is too long for this form. Email the full file or shorten your list.','Список слишком длинный. Отправьте файл по почте или сократите список.'));
    if(data.website)return;
    setStage('sending');setNotice('');
    if(image){
      try {
        const file=await prepareAttachment(image);
        if(!file?.data || file.data.length>3800000)throw new Error('image');
        data.attachment=file;
      } catch {return fail(tr('The photo could not be attached. Select a smaller JPG or remove the photo before sending.','Не удалось прикрепить фото. Выберите JPG меньшего размера или удалите фото.'));}
    }
    try {
      const response=await fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const result=await response.json();
      if(!response.ok || result.ok!==true || result.status!=='accepted' || !result.reference || result.reference==='ignored')throw new Error('delivery');
      setReceipt(requestSummary(data));setRef(result.reference);setStage('sent');
    } catch {
      fail(tr('Delivery was not confirmed. Your entries are still here. Retry or copy the request and email it to us.','Отправка не подтверждена. Данные сохранены в форме. Повторите попытку или скопируйте запрос и отправьте по почте.'));
      trackEvent('inquiry_error');return;
    }
    try { trackEvent('generate_lead',{has_product:true,has_attachment:Boolean(data.attachment),form_type:'project_rfq',buyer_type:program?.id || (purchase==='Repeat supply'?'repeat':'project'),list_size:lines.length>=10?'10_plus':lines.length>=2?'2_9':'1'}); } catch { /* Analytics must not interrupt confirmation. */ }
  }
  // Only carry the original single ASCO reference, never edited RFQ rows or contact details.
  const channelPart = !ref && onePart && lines.length === 1 && /^ASCO [A-Z0-9][A-Z0-9._/-]{1,63}$/i.test(part) ? part : '';
  const subject = ref ? 'Project RFQ '+ref : channelPart ? tr('Quote request for ','Запрос цены на ')+channelPart : 'Project RFQ';
  const emailLink='mailto:'+CONTACT_EMAIL+'?subject='+encodeURIComponent(subject);
  const chatText = channelPart
    ? tr('Please quote '+channelPart+'. Quantity: ___. Delivery city: ___.','Здравствуйте! Прошу сообщить цену на '+channelPart+'. Количество: ___. Город доставки: ___.')
    : tr('Hello, I would like to send a parts list for a project quote.','Здравствуйте! Хочу отправить список позиций для расчёта стоимости.');
  const chat='https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(chatText);
  return <main className="project-rfq" lang={russian?'ru':'en'}>
    <style>{"\n.global-float-actions{display:none!important}\n.project-rfq{--ink:#102438;--line:#d4dce3;--orange:#ff932e;background:#f3f6f8;color:var(--ink);font:16px/1.5 Arial,sans-serif;padding:clamp(24px,4vw,60px) max(4vw,calc((100% - 1190px)/2)) 92px;min-height:75vh}\n.project-rfq *{box-sizing:border-box;min-width:0}.project-rfq .rfq-grid{display:grid;grid-template-columns:minmax(0,0.82fr) minmax(0,1.62fr);gap:clamp(20px,4vw,62px);align-items:start}\n.project-rfq h1,.project-rfq h2,.project-rfq h3,.project-rfq p{font-family:inherit;margin:0;text-transform:none;color:inherit;line-height:1.18}\n.project-rfq h1{font-size:clamp(34px,3.6vw,52px);letter-spacing:-.045em;margin:13px 0 18px;overflow-wrap:anywhere}.project-rfq h2{font-size:22px;letter-spacing:-.03em}.project-rfq h3{font-size:17px}\n.project-rfq p{line-height:1.55;font-size:16px;color:#43586b}.project-rfq .rfq-kicker{font:bold 12px/1.4 Arial;letter-spacing:.12em;color:#994004}\n.project-rfq .rfq-panel{background:white;border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 30px #182b3c09;overflow:hidden}.project-rfq .rfq-panel section{margin:0;padding:clamp(18px,2.3vw,30px)}.project-rfq section+section{border-top:1px solid #dee5eb}\n.project-rfq .rfq-note{background:#102438;border-radius:10px;color:white;padding:22px;margin:24px 0}.project-rfq .rfq-note p{color:#d4e0e9;font-size:14px;margin:10px 0 16px}.project-rfq .rfq-note a{color:#ffad5f;font-weight:bold;overflow-wrap:anywhere}\n.project-rfq .rfq-row{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}.project-rfq label{display:block;font-size:14px;font-weight:700;margin:15px 0 0;line-height:1.42}\n.project-rfq input,.project-rfq textarea,.project-rfq select{display:block;background:#fff;border:1px solid #abbcc9;border-radius:5px;padding:11px;width:100%;margin:6px 0 0;font:400 16px/1.4 Arial;color:#102438;max-width:100%}\n.project-rfq input:focus,.project-rfq textarea:focus,.project-rfq select:focus{outline:2px solid #ab5100;outline-offset:1px}.project-rfq textarea{resize:vertical}.project-rfq textarea.rfq-lines{tab-size:14;background:#f9fbfc;font:15px/1.65 monospace;min-height:112px;white-space:pre-wrap;overflow-wrap:anywhere}\n.project-rfq .rfq-tip{display:block;font-size:13px;color:#475f73;margin-top:7px;line-height:1.45}.project-rfq .rfq-count{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.project-rfq .rfq-index{color:#a74300;font:700 14px monospace;margin-right:12px}\n.project-rfq button{cursor:pointer;font:700 15px/1.35 Arial;text-transform:none;letter-spacing:0}.project-rfq .rfq-send{border:none;background:var(--orange);color:#132134;padding:15px 20px;border-radius:6px;display:inline-flex;gap:18px;align-items:center;justify-content:center}.project-rfq .rfq-send:hover{background:#ffaf5e}.project-rfq button:disabled{opacity:.55;cursor:wait}.project-rfq .rfq-link{display:inline-block;padding:0;border:none;background:transparent;color:#173e5d;text-decoration:underline;text-underline-offset:3px}.project-rfq .rfq-errors{padding:14px;color:#8c250f;background:#fff2ee;margin-bottom:16px;overflow-wrap:anywhere}.project-rfq summary{font-weight:bold;cursor:pointer;padding:8px 0}.project-rfq details{margin-top:14px}.project-rfq .rfq-action{display:flex;align-items:center;gap:15px;flex-wrap:wrap}.project-rfq .rfq-mail{overflow-wrap:anywhere;color:inherit;text-decoration:underline}\n@media(max-width:880px){.project-rfq .rfq-grid{grid-template-columns:100%}.project-rfq aside{display:contents}.project-rfq .rfq-contact{order:3}.project-rfq .rfq-note{margin:0 0 16px}.project-rfq h1{margin:8px 0 12px}.project-rfq .rfq-panel{order:2}}\n@media(max-width:560px){.project-rfq .rfq-row{grid-template-columns:100%}.project-rfq .rfq-send{width:100%}.project-rfq h2{font-size:20px}.project-rfq .rfq-kicker{font-size:11px}}\n"}</style>
    {wechat && <WeChatModal onClose={()=>showWechat(false)} />}
    <div className="rfq-grid">
      <aside>
        <div>
          <button type="button" className="rfq-link" style={{marginBottom:14,fontSize:14}} onClick={switchLanguage}>{tr('Форма на русском','Form in English')}</button>
          <div className="rfq-kicker">SUNSHINE PARTS &nbsp; / &nbsp; {tr('INDUSTRIAL PROCUREMENT','ПРОМЫШЛЕННЫЕ ЗАКУПКИ')}</div>
          <h1>{tr('Request a project quote','Запросить коммерческое предложение')}</h1>
          <p>{tr('Send one list for ASCO valves, hydraulic parts and automation components. Include quantities for each item so we can check pricing and lead times by line.','Пришлите единый список клапанов ASCO, гидравлики и компонентов автоматики. Укажите количество по каждой позиции для уточнения цен и сроков.')}</p>
          {part && <p style={{marginTop:14,overflowWrap:'anywhere'}}><b>{tr('Requested part','Артикул')} · {part}</b></p>}
          {!russian && <button type="button" className="rfq-link" style={{marginTop:15}} onClick={onSingle}>Quick inquiry for one item</button>}
        </div>
        <div className="rfq-contact">
          <a className="rfq-link" style={{margin:'20px 0 4px',fontWeight:700}} download={russian?'Sunshine-Parts-RFQ-RU.csv':'Sunshine-Parts-RFQ-EN.csv'} href={template} onClick={()=>trackEvent('rfq_template_download',{language:russian?'ru':'en'})}>{tr('Download parts list template (.csv)','Скачать шаблон заявки (.csv)')} ↓</a>
          <p style={{fontSize:14,lineHeight:1.5,margin:'4px 0 20px'}}>{tr('Open in Excel, fill in your items and paste the rows into the form. Keep part numbers as text to preserve leading zeros.','Откройте файл в Excel, заполните строки и вставьте их в форму. Для артикулов выберите текстовый формат, чтобы сохранить нули в начале.')}</p>
          <div className="rfq-note"><h3>{tr('Already have a BOM or tender file?','Есть спецификация или тендерный файл?')}</h3>
          <p>{tr('Email the original Excel or PDF file with your RFQ number, delivery city and quotation deadline. Attach the file in your email app.','Отправьте Excel или PDF по почте. Укажите номер запроса, город доставки и срок подачи предложения. Прикрепите файл в почтовой программе.')}</p>
          <a href={emailLink}>{CONTACT_EMAIL} ↗</a></div>
          <div className="rfq-action"><a className="rfq-link" href={chat} target="_blank" rel="noreferrer">WhatsApp ↗</a><button className="rfq-link" type="button" onClick={()=>{showWechat(true);trackEvent('wechat_open',{page:'/quote'});}}>WeChat</button><a className="rfq-link" href={russian?'/elektromagnitnye-klapany-asco':'/asco-solenoid-valves'}>{tr('Browse ASCO valves','Клапаны ASCO')} ↗</a></div>
        </div>
      </aside>
      {stage==='sent' ? <div className="rfq-panel" role="status"><section><h2>{tr('Request submitted','Запрос отправлен')}</h2><p>{tr('Your reference','Номер запроса')} <strong>{ref}</strong></p><p>{tr('Use this reference when sending additional files.','Укажите этот номер при отправке дополнительных файлов.')}</p><a href={emailLink}>{CONTACT_EMAIL} ↗</a>
        <details><summary>{tr('View submitted details','Показать отправленные данные')}</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:14}}>{receipt}</pre></details>
        <a className="rfq-link" style={{marginTop:15}} href={russian?'/quote#lang=ru':'/quote'} onClick={e=>{e.preventDefault();window.location.hash=russian?'lang=ru':'';window.location.reload();}}>{tr('Start another request','Создать новый запрос')}</a>
        </section></div> :
      <form className="rfq-panel" onSubmit={submit} aria-busy={sending} onChange={e=>{
        const el=e.target;
        if(['source','reference','date','scope','lineSize','outputSignal','coil','ports'].includes(el.name)){
          const {name,value}=el;setExtraInputs(prev=>({...prev,[name]:value}));
        }
        setCopyNote('');setPreview(null);
        if(stage==='error'){setStage('draft');setNotice('');}
      }}>
        <section>
          <h2><span className="rfq-index">01</span>{tr('Parts and quantities','Артикулы и количество')}</h2>
          <label>{tr('One item per line · paste columns from Excel','Одна позиция в строке · можно вставить из Excel')} *
            <textarea className="rfq-lines" name="items" rows={4} required value={list} onChange={e=>setList(e.target.value)} placeholder={tr('Brand / part number       Quantity       Specification\nASCO G551A001MS          24 pcs         24 V DC','Бренд / артикул        Количество       Характеристики\nASCO G551A001MS        24 шт.           24 В DC')} />
          </label>
          <div className="rfq-count"><span className="rfq-tip" aria-live="polite">{tr('Lines','Строк')}: {lines.length}</span><span className="rfq-tip">{onePart ? tr('Enter the quantity below or add it in the list.','Укажите количество ниже или рядом с артикулом.') : tr('Include voltage, suffix and unit where applicable.','Укажите напряжение, суффикс и единицу измерения.')}</span></div>
          {onePart && <label>{tr('Quantity for ','Количество для ')}{part} *<input name="firstQty" required value={firstQty} onChange={e=>setFirstQty(e.target.value)} maxLength={60} placeholder={tr('Quantity and unit, e.g. 12 pcs','Количество и единица, например 12 шт.')}/></label>}
          {!onePart && firstQty.trim() && <p className="rfq-tip" role="status">{tr('The list changed. Include all quantities in the list above, including ','Список изменился. Укажите все количества в строках выше, включая ')}{firstQty} ({part}).</p>}
          {isFlowRequest && <fieldset style={{border:'1px solid #d7e1e8',borderRadius:8,padding:'12px 14px 0',margin:'16px 0',minWidth:0}}>
            <legend style={{fontWeight:700,padding:'0 6px'}}>{tr('8750W configuration (optional)','Исполнение 8750W (необязательно)')}</legend>
            <label>{tr('What do you need?','Что требуется?')}<select name="scope" defaultValue=""><option value="">{tr('Confirm from model code or nameplate','Уточнить по коду или шильдику')}</option><option value="Complete flow meter">{tr('Complete flow meter','Расходомер в сборе')}</option><option value="Sensor only">{tr('Sensor only','Только датчик')}</option><option value="Transmitter only">{tr('Transmitter only','Только преобразователь')}</option></select></label>
            <label>{tr('Line size and flange rating','Диаметр и класс фланца')}<input name="lineSize" maxLength={125} placeholder={tr('DN or inches, flange standard and rating','DN или дюймы, стандарт и класс фланца')}/></label>
            <label>{tr('Output signal and mounting','Выходной сигнал и монтаж')}<input name="outputSignal" maxLength={125} placeholder={tr('Signal, integral or remote transmitter','Сигнал, встроенный или выносной преобразователь')}/></label>
          </fieldset>}
          {isValveRequest && <div className="rfq-row"><label>{tr('ASCO coil voltage (optional)','Напряжение катушки ASCO')}<input name="coil" maxLength={90} placeholder={tr('Voltage, AC or DC, frequency','Напряжение, AC или DC, частота')}/></label><label>{tr('ASCO port and thread (optional)','Присоединение и резьба ASCO')}<input name="ports" maxLength={90} placeholder={tr('Port size and thread type','Размер и тип резьбы')}/></label></div>}
          {lines.length>1 && <details><summary>{tr('Review pasted list','Проверить список')}</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:14}}>{cleanList}</pre></details>}
          <div className="rfq-row">
            <label>{tr('Purchase type','Тип закупки')}<select name="purchase" value={purchase} onChange={e=>setPurchase(e.target.value)}><option value="Project / one-time">{tr('Project or one-time order','Проект или разовый заказ')}</option><option value="Maintenance">{tr('Maintenance and spares','Ремонт и запчасти')}</option><option value="Repeat supply">{tr('Recurring supply','Регулярные поставки')}</option><option value="Distributor">{tr('Distributor stock','Закупка для перепродажи')}</option><option value="Tender">{tr('Tender','Тендер')}</option><option value="OEM production">{tr('OEM production','Серийное производство')}</option></select></label>
            <label>{tr('Brand requirements','Требования к бренду')}<select name="source"><option value="Specified brand only">{tr('Specified brand only','Только указанный бренд')}</option><option value="Quote alternatives separately">{tr('Quote alternatives separately','Аналоги отдельной строкой')}</option><option value="By line">{tr('See individual lines','См. по каждой позиции')}</option></select></label>
          </div>
          {program && <p style={{padding:'12px 14px',background:'#f0f5fa',color:'#20394e',fontSize:15,lineHeight:1.5,margin:'4px 0 15px',borderLeft:'3px solid #ed852a'}}>{russian?program.hintRu:program.hint}</p>}
          {(purchase==='Tender'||deadline) && <label>{tr('Quotation deadline and time zone','Крайний срок подачи и часовой пояс')}<input name="deadline" maxLength={100} value={deadline} onChange={e=>setDeadline(e.target.value)} placeholder={tr('Date, time and time zone','Дата, время и часовой пояс')}/></label>}
          {(['Distributor','OEM production','Repeat supply'].includes(purchase)||schedule) && <label>{tr('Annual quantity and delivery schedule','Годовой объём и график поставок')}<input name="schedule" maxLength={170} value={schedule} onChange={e=>setSchedule(e.target.value)} placeholder={tr('Example — 480 pcs per year, 120 each quarter','Например, 480 шт. в год, по 120 шт. в квартал')}/></label>}
          <details open={showDetails} onToggle={e=>setShowDetails(e.currentTarget.open)}><summary>{tr('Delivery date, documents or nameplate photo','Сроки, документы или фото шильдика')}</summary>
            <label>{tr('Required documents and standards','Необходимые документы и стандарты')}<input name="documents" maxLength={240} value={documents} onChange={e=>setDocuments(e.target.value)} placeholder={tr('List documents needed with the quote or shipment','Укажите документы к предложению или отгрузке')}/></label>
            <div className="rfq-row"><label>{tr('Your RFQ number','Номер запроса')}<input name="reference" maxLength={100} /></label><label>{tr('Requested delivery date','Желаемая дата поставки')}<input name="date" type="date" /></label></div>
            <label>{tr('Additional requirements','Дополнительные требования')}<textarea name="notes" rows={3} value={notes} onChange={e=>setNotes(e.target.value)} placeholder={tr('Quote deadline, Incoterms, required certificates, annual quantities or delivery schedule','Срок подачи предложения, Инкотермс, сертификаты или график поставок')}/></label>
            <label>{tr('One photo · JPG, PNG or WebP, up to 20 MB','Одно фото · JPG, PNG или WebP до 20 МБ')}<input name="attachment" type="file" accept="image/jpeg,image/png,image/webp" /></label>
          </details>
        </section>
        <section>
          <h2><span className="rfq-index">02</span>{tr('Company and destination','Компания и место доставки')}</h2>
          <div className="rfq-row">
            <label>{tr('Company','Компания')} *<input name="company" required maxLength={130} autoComplete="organization" /></label>
            <label>{tr('Contact name','Контактное лицо')} *<input name="name" required maxLength={90} autoComplete="name"/></label>
            <label>{tr('Work email','Рабочая почта')} *<input name="email" required type="email" maxLength={180} autoComplete="email" /></label>
            <label>{tr('Delivery city and country','Город и страна доставки')} *<input name="destination" required maxLength={160} /></label>
          </div>
          <label>{tr('Phone or WhatsApp (optional)','Телефон или WhatsApp (по желанию)')}<input type="tel" name="phone" autoComplete="tel" maxLength={60}/></label>
          <div hidden><input type="text" name="website" tabIndex={-1} autoComplete="off" /></div>
        </section>
        <section>
          <div style={{margin:'12px 0',fontSize:14,color:tooLong?'#962e0e':'#475e6b'}}>{tr('Request length','Объём запроса')} · {messageLength.toLocaleString(russian?'ru-RU':'en-US')} / {RFQ_MAX.toLocaleString(russian?'ru-RU':'en-US')}</div>
          {tooLong && <div className="rfq-errors" role="alert">{tr('This list is over the form limit. Copy the full request and email it, or attach your spreadsheet in your email app.','Запрос превышает лимит формы. Скопируйте его целиком и отправьте по почте или прикрепите таблицу в почтовой программе.')} <a className="rfq-mail" href={emailLink}>{CONTACT_EMAIL}</a></div>}
          {preview && <div style={{padding:16,marginBottom:16,background:'#f2f6f8',borderLeft:'4px solid #ed852a',minWidth:0}}>
            <strong>{tr('Request preview','Предпросмотр запроса')}</strong>
            <pre style={{fontSize:14,whiteSpace:'pre-wrap',overflowWrap:'anywhere',maxHeight:320,overflowY:'auto'}}>{preview.text}</pre>
            {preview.file && <p style={{overflowWrap:'anywhere'}}>{tr('Selected photo','Выбранное фото')} · {preview.file}</p>}
          </div>}
          {stage==='error' && <div className="rfq-errors" role="alert">{notice} <a className="rfq-mail" href={emailLink}>{CONTACT_EMAIL}</a></div>}
          <div className="rfq-action"><button className="rfq-send" disabled={sending||tooLong} type="submit">{sending?tr('Sending…','Отправка…'):tr('Send RFQ','Отправить запрос')} <ArrowUpRight size={18}/></button><button type="button" className="rfq-link" aria-expanded={!!preview} onClick={preview?()=>setPreview(null):reviewRequest}>{preview?tr('Hide preview','Скрыть просмотр'):tr('Review RFQ','Проверить запрос')}</button><button className="rfq-link" type="button" onClick={copyRequest}>{tr('Copy request','Скопировать запрос')}</button></div>
          <span className="rfq-tip" role="status">{copyNote}</span>
          <a className="rfq-tip" href="/privacy" target="_blank" rel="noreferrer">{tr('Privacy policy','Политика конфиденциальности')}</a>
        </section>
      </form>}
    </div>
  </main>;
}

function QuotePage({ language, setLanguage, t }) {
  const { hash } = useLocation();
  const [buyer,setBuyer]=useState('');
  useEffect(()=>{
    const id=new URLSearchParams(hash.slice(1)).get('buyer');
    setBuyer(BUYER_PROGRAMS.some(p=>p.id===id)?id:'');
  },[hash]);
  const [part, setPart] = useState('');
  // Read the fragment after hydration. Neither the HTTP request nor the API page field needs the search term.
  useEffect(() => {
    setPart((new URLSearchParams(hash.slice(1)).get('part') || '').replace(/[\x00-\x1f]/g, ' ').trim().slice(0, 160));
  }, [hash]);
  const request = part ? { model:part, name:'Catalog request', draft:'Please quote ' + part + '.\nMachine / application: ' }
    : { model:'', name:'General sourcing request' };
  const chat = 'Hello SUNSHINE PARTS, please send a quotation' + (part ? ' for ' + part : '') + '.\nQuantity: \nDestination: ';
  const [selected, setSelected] = useState(null);
  const [russian, setRussian] = useState(language === 'ru');
  useEffect(()=>setRussian(language === 'ru' || (language === 'en' && new URLSearchParams(hash.slice(1)).get('lang') === 'ru')),[language,hash]);
  if (language === 'en' || language === 'ru') return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} />
    <ProjectRFQ key={JSON.stringify([part,buyer])} buyer={buyer} part={part} russian={russian} switchLanguage={()=>setRussian(value=>!value)} onSingle={()=>setSelected(request)} />
    {selected && <InquiryModal product={selected} copy={t} onClose={() => setSelected(null)} />}</div>;
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="quote-page"><div className="quote-page-copy"><div className="eyebrow amber"><span></span> DIRECT INQUIRY</div><h1>Request a<br /><em>quotation.</em></h1><p>Send the model, quantity, destination and application detail. Attach a nameplate photo for faster matching.</p>{part && <p className="sp-ref">Requested part · {part}</p>}<button className="button primary" onClick={() => setSelected(request)}>{t.open} <ArrowUpRight size={17} /></button></div><div className="quote-page-panel"><h2>What should you include?</h2><ul><li>Product model or part number</li><li>Required quantity and destination</li><li>Machine or application details</li><li>Nameplate or product photo if available</li></ul><a className="button whatsapp" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(chat)}`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> {t.whatsapp}</a></div></main>{selected && <InquiryModal product={selected} copy={t} onClose={() => setSelected(null)} />}</div>;
}

function ModelNoteSection({ note }) {
  return <section className="detail-section model-note-section" id="model-notes">
    <div className="detail-section-heading">
      <div className="eyebrow amber"><span></span> MODEL NOTES</div>
      <h2>{note.title}</h2>
    </div>
    <div className="detail-spec-table">{note.table.map(([label, value]) => <div key={label}><b>{label}</b><span>{value}</span></div>)}</div>
    <div className="detail-two-column">
      <div><h3>Where this reference belongs</h3><ul className="detail-check-list">{note.fitFor.map((item) => <li key={item}>{item}</li>)}</ul></div>
      <div><h3>The mix-up to avoid</h3><ul className="detail-check-list">{note.notFitFor.map((item) => <li key={item}>{item}</li>)}</ul></div>
    </div>
    <h3>Commonly confused with</h3>
    <div className="detail-spec-table">{note.confusedWith.map(([reference, why]) => <div key={reference}><b>{reference}</b><span>{why}</span></div>)}</div>
    <p className="detail-spec-note">Related reading: {note.reading.map((href, index) => <span key={href}>{index > 0 ? ' · ' : ''}<Link to={href}>{href.replace('/blog/', '').replace(/-/g, ' ')}</Link></span>)}</p>
    <p className="detail-spec-note">Compiled from published series documentation and parts catalogues that list these reference numbers. Confirm the exact variant before ordering.</p>
  </section>;
}

function ProductDetailPage({ language, setLanguage, t }) {
  const location = useLocation();
  const ui = productUi(language);
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [location.search]);
  const params = new URLSearchParams(location.search);
  const routePath = splitLang(location.pathname).path;
  const slugQuery = routePath.startsWith('/products/detail/') ? decodeURIComponent(routePath.slice('/products/detail/'.length)) : '';
  const itemSlug = routePath.startsWith('/products/item/') ? decodeURIComponent(routePath.slice('/products/item/'.length)) : '';
  const modelQuery = params.get('model') || '';
  const keyQuery = params.get('k') || '';
  const imageQuery = params.get('image') || '';
  const bySlug = (slugQuery || itemSlug) && productForSlug(productsWithImages, slugQuery || itemSlug);
  const slugMatch = bySlug ? [bySlug] : [];
  const matchedByKey = keyQuery ? productsWithImages.filter((product) => product.key === keyQuery || product.variants?.some((variant) => variant.key === keyQuery)) : [];
  const matchingProducts = slugMatch.length ? slugMatch : (matchedByKey.length ? matchedByKey : productsWithImages.filter((product) => !isPlaceholderModel(modelQuery) && (modelMatches(product.model, modelQuery) || product.variants?.some((variant) => modelMatches(variant.model, modelQuery)))));
  const parent = slugMatch[0] || matchedByKey[0] || matchingProducts.find((product) => imageQuery && product.image === imageQuery) || matchingProducts.find((product) => product.gallery?.length) || productsWithImages.find((product) => imageQuery && product.image === imageQuery) || matchingProducts[0] || productsWithImages[0];
  const variant = modelMatches(parent?.model, modelQuery) ? parent : parent?.variants?.find((item) => modelMatches(item.model, modelQuery)) || parent;
  const product = localizeProduct({ ...parent, ...variant, image: parent?.image, family: parent?.family, fit: variant?.fit || parent?.fit, sourceTitle: variant?.sourceTitle || parent?.sourceTitle }, language);
  const visibleModel = modelLabel(product);
  const is8750 = /^Rosemount\s+8750W$/i.test(String(product.model || '').trim());
  const flowDetail = language==='en' && is8750;
  const confirmTerms = termsByRequest(product);
  const ascoDetail = language === 'en' && product.family === 'Solenoid Valves' && isAscoValve(product) && product.model && !String(product.model).includes(',');
  const ascoModel = ascoDetail ? 'ASCO ' + String(product.model).trim().replace(/^ASCO\s+/i, '').toUpperCase() : '';
  const ascoSeries = ascoDetail && String(product.model).toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^(?:ASCO)?[A-Z]*(8210|8320|551)/)?.[1];
  const whatsappText = encodeURIComponent(language === 'es' ? 'Hola, quisiera cotizar ' + visibleModel + '.\nCantidad: \nDestino: \nReferencia completa: ' : `Hello SUNSHINE PARTS, I would like a quotation for ${visibleModel}.\nQuantity: \nDestination: \nMachine / application: `);
  const parentSlug = parent ? productSlugOf(parent) : '';
  const familyPeers = productsWithImages.filter((item) => item.family === product.family && item.key !== parent?.key && productSlugOf(item) !== parentSlug);
  const peerSlugs = new Set();
  const relatedProducts = [
    ...familyPeers.filter((item) => (item.brand || '') === (product.brand || '')),
    ...familyPeers.filter((item) => (item.brand || '') !== (product.brand || ''))
  ].filter((item) => {
    const slug = productSlugOf(item);
    if (peerSlugs.has(slug)) return false;
    peerSlugs.add(slug);
    return true;
  }).slice(0, 12);
  const familyHub = language === 'en' && categoryFor(product.family) ? categoryPath(categoryFor(product.family)) : '/products';
  const galleryImages = [product.image, ...(product.gallery || [])].filter(Boolean).filter((image, index, list) => list.indexOf(image) === index).slice(0, 6);
  const moqText = confirmTerms ? ui.moq + ': ' + ui.onRequest : product.moq ? translateStaticText(language, product.moq) : `${ui.moq}: ${MOQ_DEFAULT}`;
  const priceText = !confirmTerms && product.price ? translateStaticText(language, product.price) : `${ui.fob}: ${ui.onRequest}`;
  const specRows = [[ui.productFamily, localizedFamilyLabel(product.family, language)], [ui.modelSeries, visibleModel], [BRAND_ROW[language] || 'Brand', product.brand || (product.quoteOnly ? ui.onRequest : 'OEM cross-reference')], [ui.fit, product.fit || ui.notProvided], [ui.moq, bareTerm(moqText)], [leadTimeLabel(language), confirmTerms ? ui.onRequest : leadTimeFor(language)], [ui.fob, bareTerm(priceText)]];
  const technicalSpecs = specsForModel(parent?.model).length
    ? specsForModel(parent?.model)
    : (specsForModel(modelQuery).length ? specsForModel(modelQuery) : specsForModel(product.model));
  const detailSpecRows = [...specRows.slice(0, 3), ...technicalSpecs, ...specRows.slice(3)];
  const familyOverview = {
    Pumps: { title: 'Hydraulic pumps', image: '/assets/images/category-pump-representative.webp', text: 'Pump selection depends on model, displacement, pressure, control details, mounting and the machine application.' },

    Valves: { title: 'Hydraulic valves', image: '/assets/images/category-hydraulic-valve-representative.webp', text: 'Valve matching depends on function, interface, control method, pressure range and the existing hydraulic system.' },
    'Solenoid Valves': { title: 'Solenoid valves', image: '/assets/images/category-pneumatic-valve-representative.webp', text: 'Confirm voltage, port size, function, medium and installation requirements before quotation.' },
    'Pneumatic Valves': { title: 'Pneumatic valves', image: '/assets/images/category-pneumatic-valve-representative.webp', text: 'Pneumatic valve selection should be checked against circuit function, port details, pressure and the working medium.' },
    Cylinders: { title: 'Cylinders & actuators', image: '/assets/images/category-cylinder-representative.webp', text: 'Cylinder and actuator matching depends on bore, stroke, mounting, operating pressure and the machine application.' },
    'Process Control Valves': { title: 'Process control valves', image: '/assets/images/process/process-valves-category.webp', text: 'Positioner, regulator and control valve selection depends on the actuator type, signal, supply pressure, medium and required shutoff class.' },
    'Industrial Instruments': { title: 'Industrial instruments', image: '/assets/images/instruments/category/industrial-instruments-category.webp', text: 'Transmitter selection depends on the measured variable, range and span, process connection, wetted material, output signal and the area classification of the installation.' }
  }[product.family] || { title: product.family || 'Industrial component', image: product.image, text: 'Share the model, application and available technical information so the selected component can be reviewed accurately.' };
  const modelNote = language === 'en' ? modelNoteFor(parent?.model || product.model) : null;
  const detailFaqs = [
    ...((language === 'en' || language === 'es') && /^ASCO G551A001MS$/i.test(visibleModel) ? [[
      language === 'es' ? '¿Basta con G551A001MS para identificar la tensión de la bobina?' : 'Does G551A001MS alone identify the coil voltage?',
      <>{language === 'es' ? 'No. Copie el código completo de la placa y la tensión de la bobina. Indique si es CA o CC y, para CA, la frecuencia. Emerson distingue, por ejemplo, ' : 'No. Copy the full valve code and the coil label, including AC or DC and the frequency for AC. For example, Emerson lists '}
        <a style={{textDecoration:'underline'}} href="https://discreteautomation.emerson.com/product/asco-sku-scg551a001ms48dc">SCG551A001MS.48/DC (48 V DC)</a>
        {language === 'es' ? ' y ' : ' and '}
        <a style={{textDecoration:'underline'}} href="https://discreteautomation.emerson.com/product/asco-sku-scg551a001ms23050-60">SCG551A001MS.230/50-60 (230 V AC, 50/60 Hz)</a>.
        {language === 'es' ? ' Verifique la compatibilidad por separado. Si falta el código completo, adjunte una foto de ambas etiquetas a la solicitud.' : ' Confirm compatibility separately. If the code is incomplete, attach a photo showing both labels to your request.'}</>
    ]] : []),
    ...(modelNote ? modelNote.faqs : []),
    [(DETAIL_FAQ_CONFIRM[language] || DETAIL_FAQ_CONFIRM.en).replace('{model}', visibleModel), 'Send the model number, brand, nameplate photo and machine application. Final fit should be confirmed against the selected equipment and interface.'],
    ['What information should be included in a quotation request?', 'Include quantity, destination, application and any available drawing, product image or nameplate photo.'],
    ['Can you provide more models or brands?', 'The catalog contains multiple product families and source records. Send your requirement and we will review the available matching route.'],
    ['Are all specifications shown on this page final?', 'Only values available in the current product record are shown. Missing technical, commercial or document details should be confirmed through inquiry.']
  ];
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} onProductQuote={() => setSelected(product)} productMessage={whatsappText} /><main className="product-detail-page"><div className="mobile-rfq-bar"><a className="button whatsapp" href={`https://wa.me/${WHATSAPP}?text=${whatsappText}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a><button className="button primary" onClick={() => setSelected(product)}>{t.quote} <ArrowUpRight size={16} /></button></div><div className="detail-breadcrumb"><Link to="/products">{ui.products}</Link><span>›</span>{language === 'en' && categoryFor(product.family) ? <Link to={categoryPath(categoryFor(product.family))}>{categoryFor(product.family).title}</Link> : <span>{localizedFamilyLabel(product.family, language)}</span>}<span>›</span><strong>{visibleModel}</strong></div><section className="detail-hero"><div className="detail-gallery"><div className="detail-visual"><img src={galleryImages[0]} alt={`${visibleModel} ${product.name}`} onError={(event) => { event.currentTarget.src = '/assets/images/placeholder.svg'; }} /><span className="detail-visual-label">SUNSHINE PARTS · {product.imageType === 'representative' ? ui.representative : ui.actual}</span></div>{galleryImages.length > 1 && <div className="detail-thumbnails">{galleryImages.map((image, index) => <button type="button" key={image} className={index === 0 ? 'active' : ''} onClick={(event) => { const hero = event.currentTarget.closest('.detail-gallery').querySelector('.detail-visual img'); hero.src = image; event.currentTarget.parentElement.querySelectorAll('button').forEach((button) => button.classList.remove('active')); event.currentTarget.classList.add('active'); }}><img src={image} alt={`${visibleModel} view ${index + 1}`} /></button>)}</div>}</div><div className="detail-summary"><div className="eyebrow amber"><span></span> {localizedFamilyLabel(product.family, language).toUpperCase()} / {ui.detail.toUpperCase()}</div>{flowDetail ? <>
      <h1>Rosemount 8750W Magnetic Flow Meter</h1>
      <div style={{display:'flex',flexWrap:'wrap',gap:'12px 18px',margin:'14px 0',fontWeight:700}}>
        <a href="/catalog/industrial-instruments" style={{textDecoration:'underline'}}>Industrial instruments</a>
        <a href="/quote#lang=ru&part=Rosemount%208750W" lang="ru" style={{textDecoration:'underline'}}>Запросить цену ↗</a>
      </div>
    </> : ascoDetail ? <>
      <h1>{ascoModel} Solenoid Valve</h1>
      <div style={{display:'flex',flexWrap:'wrap',gap:'10px 18px',margin:'16px 0',fontWeight:600}}>
        <a href="/asco-solenoid-valves" style={{textDecoration:'underline'}}>ASCO solenoid valves</a>
        {ascoSeries && <a href={'/asco-' + ascoSeries + '-series'} style={{textDecoration:'underline'}}>ASCO {ascoSeries} series</a>}
        <a lang="ru" href={'/quote#lang=ru&part='+encodeURIComponent(ascoModel)} style={{textDecoration:'underline'}}>Запросить цену ↗</a>
      </div>
    </> : <><h1>{language === 'en' && slugQuery === '4v310-08' && /4V310-08/i.test(visibleModel) ? '4V310-08 Pneumatic Solenoid Valve' : product.name || product.model}</h1>{visibleModel !== product.name && <h2>{visibleModel}</h2>}</>}<p className="detail-lead">{language==="es" ? (isAscoValve(product) ? "¿Necesita la válvula completa o solo la bobina? Envíe una foto de la placa, la tensión, la cantidad y la ciudad de entrega." : product.family==="Air Springs" ? "Envíe una foto de la etiqueta y de los puntos de montaje para identificar la referencia." : "Indique el modelo, la cantidad y el destino para solicitar una cotización.") : flowDetail ? <>For water and wastewater projects, specify whether you need the complete flow meter, a sensor or a transmitter. For a replacement, send the full code or a nameplate photo so we can check the configuration before quoting.</> : ascoModel === 'ASCO G551A001MS' ? <>Do you need the complete G551A001MS valve or just the coil? For a complete valve, send the full valve code and coil voltage. For a coil only, include the coil code and voltage from its label. A clear photo helps us check the markings. Add the quantity and delivery city for a quote.</> : ascoDetail ? <>{String(product.name || 'ASCO solenoid valve').trim().replace(/[.]+$/, '')}. For a quote, send your nameplate photo, coil voltage, quantity and delivery city.</> : <>{localizedFamilyLabel(product.family, language)} for {product.fit || ui.application}. Send the model, quantity and destination for a quotation.</>}</p><PartGuide language={language} path={routePath} /><div className="detail-pills"><span>{moqText}</span><span>{priceText}</span><span>{leadTimeLabel(language)}: {confirmTerms ? ui.onRequest : leadTimeFor(language)}</span></div><dl className="detail-data-panel">{specRows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || 'Not provided'}</dd></div>)}</dl><div className="detail-ctas"><a className="button whatsapp" href={`https://wa.me/${WHATSAPP}?text=${whatsappText}`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> {t.whatsapp}</a>{flowDetail ? <a className="button primary" href="/quote#part=Rosemount%208750W">Quote this 8750W <ArrowUpRight size={17}/></a> : <button className="button primary" onClick={() => setSelected(product)}>{t.quote} <ArrowUpRight size={17} /></button>}</div>{flowDetail ? <div style={{margin:'16px 0',lineHeight:1.55}}><b>Preparing a project list?</b> Include the line size, flange rating and required output on each line. <a href="/quote#buyer=epc&part=Rosemount%208750W" style={{fontWeight:700,textDecoration:'underline'}}>Request an itemized tender quote ↗</a></div> : language === 'en' && <div style={{margin:'16px 0'}}><Link to={'/quote#part='+encodeURIComponent(ascoModel || visibleModel)} style={{fontWeight:700,textDecoration:'underline'}}>Request project pricing for this and other parts ↗</Link></div>}<p className="detail-note">{language==="es"?"Indique el modelo, la cantidad y el destino. Adjunte una foto de la placa si la tiene.":<>Send the model, quantity, destination and a nameplate photo for faster matching. {REPLY_NOTE}</>}</p></div></section>{(flowDetail || ascoDetail) && <QuickRFQ key={ascoModel || visibleModel} initial={ascoModel || visibleModel}
      placement={ascoDetail ? 'asco_detail' : '8750w_detail'}
      heading={'Get a quote for ' + (ascoModel || visibleModel)}
      hint={ascoDetail ? 'Add the exact voltage, frequency and order quantity. For repeat orders, include your release schedule.' : 'For pricing or a data sheet, include the full order code, line size and process connection if available.'} />}
    <section className="detail-buying-bar"><div><span>BUYING FORMAT</span><b>REPLACEMENT / PROJECT / STOCK</b></div><div><span>QUOTE INPUTS</span><b>MODEL · QTY · DESTINATION</b></div><div><span>CONTACT ROUTE</span><b>EMAIL / WHATSAPP / RFQ</b></div></section><section className="detail-tabs" aria-label="Product detail sections"><a href="#product-description">Product details</a><a href="#product-specification">Specification</a><a href="#product-faq">FAQ</a><a href="#supplier-information">Supplier information</a></section><section id="product-description" className="detail-section detail-description-section"><div className="detail-section-heading"><div className="eyebrow amber"><span></span> PRODUCT DESCRIPTION</div><h2>{language === 'es' ? <>Datos para<br /><em>elegir el producto</em></> : <>{familyOverview.title}<br /><em>for practical sourcing.</em></>}</h2><p>{familyOverview.text}</p></div><div className="detail-description-grid"><div className="detail-description-copy">{modelNote
              ? modelNote.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)
              : <><p><strong>{product.name || visibleModel}</strong> is listed in the SUNSHINE PARTS catalog for model-led product review and quotation requests.</p><p>Use the product image, model reference and application information as a starting point. If the exact configuration is important, send a clear nameplate photo or drawing before ordering.</p></>}<div className="detail-description-actions"><button className="button primary" onClick={() => setSelected(product)}>{t.quote} <ArrowUpRight size={16} /></button><a className="button secondary" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent((language === 'es' ? 'Solicitud de cotización para ' : 'Inquiry for ') + visibleModel)}`}>Email product inquiry <ArrowUpRight size={16} /></a></div></div><div className="detail-category-visual"><img src={familyOverview.image} alt={`${familyOverview.title} category representative`} /><span>Category representative · confirm exact model</span></div></div></section><section id="product-specification" className="detail-section detail-specification-section"><div className="detail-section-heading"><div className="eyebrow amber"><span></span> SPECIFICATION</div><h2>{language === 'es' ? <>Qué confirmar<br /><em>antes de cotizar</em></> : <>Information to review<br /><em>before quotation.</em></>}</h2><p>{technicalSpecs.length ? 'Published series data for this model is listed below. Control type, shaft, port and seal configuration are confirmed against your application at quotation.' : 'Exact technical values vary by selected model and application. The current record is shown below without adding unverified values.'}</p></div><div className="detail-spec-table">{detailSpecRows.map(([label,value]) => <div key={label}><b>{label}</b><span>{value || 'Not provided · confirm with inquiry'}</span></div>)}</div>{technicalSpecs.length > 0 && <p className="detail-spec-note">Series data compiled from published documentation for this model designation. Confirm the exact variant before ordering.</p>}</section>{modelNote && <ModelNoteSection note={modelNote} />}<section className="detail-section detail-two-column detail-application-section"><div><div className="eyebrow amber"><span></span> APPLICATIONS</div><h2>{language === 'es' ? <>Requisitos<br /><em>del equipo</em></> : <>Built around<br /><em>the machine.</em></>}</h2></div><div><p>{product.fit || 'Share the machine model, operating conditions and installation requirements so the exact component can be confirmed.'}</p><ul className="detail-check-list"><li>Machine or system context</li><li>Model, series or nameplate photo</li><li>Quantity and destination</li><li>Interface or operating details when available</li></ul></div></section><section id="supplier-information" className="detail-section supplier-information-section"><div className="detail-section-heading"><div className="eyebrow amber"><span></span> SUPPLIER INFORMATION</div><h2>{language === 'es' ? <>Cómo revisamos<br /><em>su consulta</em></> : <>A clearer route from<br /><em>part to conversation.</em></>}</h2></div><div className="supplier-information-grid"><article><b>01</b><h3>Catalog and model review</h3><p>Product family, model, image and source reference stay together on the detail page.</p></article><article><b>02</b><h3>Technical confirmation</h3><p>Pressure, flow, interface, material or other product-specific requirements should be confirmed for the selected model.</p></article><article><b>03</b><h3>Direct contact</h3><p>Send the requirement by RFQ, email or WhatsApp with the information already available.</p></article></div></section><section className="detail-process-section"><div className="detail-section-heading"><div className="eyebrow amber"><span></span> PRODUCTION &amp; ORDER PROCESS</div><h2>{language === 'es' ? <>Cómo preparar<br /><em>su pedido</em></> : <>Prepare the request<br /><em>with useful context.</em></>}</h2><p>This process explains how to organize a product inquiry. Availability, lead time and shipping terms are confirmed separately for each request.</p></div><div className="detail-process-grid"><article><b>01</b><h3>Identify</h3><p>Start with model, product family or a nameplate photo.</p></article><article><b>02</b><h3>Review</h3><p>Confirm the application, interface and available product information.</p></article><article><b>03</b><h3>Quote</h3><p>Share quantity and destination for commercial review.</p></article><article><b>04</b><h3>Coordinate</h3><p>Confirm documents, packaging and shipping details for the selected order.</p></article></div></section><section className="detail-section detail-faq-section" id="product-faq"><div className="detail-section-heading"><div className="eyebrow amber"><span></span> PRODUCT FAQ</div><h2>{language === 'es' ? <>Preguntas<br /><em>frecuentes</em></> : <>Questions buyers<br /><em>usually ask.</em></>}</h2></div><div className="detail-faq-list">{detailFaqs.map(([question,answer]) => <details key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</div></section><section className="detail-section detail-quote-band"><div><div className="eyebrow amber"><span></span> READY TO SOURCE</div><h2>{language === 'es' ? <>¿Necesita este<br /><em>componente?</em></> : <>Need this exact<br /><em>component?</em></>}</h2></div><div><p>Request a quotation with the model, quantity and destination. Our team will follow up with the relevant sourcing route.</p><button className="button primary" onClick={() => setSelected(product)}>{t.open} <ArrowUpRight size={17} /></button></div></section>{relatedProducts.length > 0 && <section className="detail-section related-products"><div className="detail-section-heading"><div className="eyebrow amber"><span></span> RELATED PRODUCTS</div><h2>{language === 'es' ? <>Más productos<br /><em>de esta familia</em></> : <>More from this<br /><em>product family.</em></>}</h2></div><div className="related-product-grid">{relatedProducts.map((item) => <Link key={item.key || item.model} to={detailHref(item)} className="related-product-card"><img src={cardImage(item.image)} alt={localizeProduct(item, language).name} width="424" height="424" /><span>{localizedFamilyLabel(item.family, language)}</span><b>{modelLabel(item)}</b><small>{localizeProduct(item, language).name}</small></Link>)}</div><Link className="related-hub-link" to={familyHub}>{(HUB_LINK_LABEL[language] || HUB_LINK_LABEL.en).replace('{family}', localizedFamilyLabel(product.family, language))} <ArrowUpRight size={15} /></Link></section>}</main>{selected && <InquiryModal product={selected} copy={t} onClose={() => setSelected(null)} />}</div>;
}

function PartGuide({ language, path }) {
  if (language !== 'en') return null;
  const guide = POSTS.find(post => post.englishOnly && post.related.some(item => item.href === path));
  return guide ? <Link className="sp-assist" to={postHref(guide)}>{guide.title} →</Link> : null;
}

// Every model in the current view, as plain links. The card grid only shows the first eight,
// so without this list most product pages have no internal link pointing at them.
function ModelIndex({ items, language }) {
  // Keep numbered models discoverable. Expand translated photo-only rows on demand
  // instead of publishing hundreds of links to noindex pages on every locale.
  const [expandedPhotos, setExpandedPhotos] = useState({});
  const groups = useMemo(() => {
    const map = new Map();
    items.forEach((item) => {
      const family = item.family || 'Other';
      if (!map.has(family)) map.set(family, []);
      map.get(family).push(item);
    });
    return [...map.entries()];
  }, [items]);
  if (items.length < 9) return null;
  return <section className="model-index" aria-label="All model numbers in this view">
    <div className="model-index-head">
      <div className="eyebrow amber"><span></span> MODEL INDEX</div>
      <h2>{(ALL_MODELS_LABEL[language] || ALL_MODELS_LABEL.en).replace('{n}', items.length)}<br /><em>{ALL_MODELS_EM[language] || ALL_MODELS_EM.en}</em></h2>
      <p>Every model number below opens its own page. Use the search box above, or Ctrl+F, to jump to a number.</p>
    </div>
    {groups.map(([family, list]) => {
      const numbered = list.filter((item) => !isPlaceholderModel(item.model));
      const unnumbered = list.filter((item) => isPlaceholderModel(item.model));
      return <div className="model-index-group" key={family}>
        <h3>{localizedFamilyLabel(family, language)} <small>{list.length}</small></h3>
        {numbered.length > 0 && <ul>{numbered.map((item, index) => <li key={`${item.key || item.model}-${index}`}><Link to={detailHref(item)}>{modelLabel(item)}</Link></li>)}</ul>}
        {unnumbered.length > 0 && language !== DEFAULT_LANGUAGE && <button type="button"
          aria-expanded={Boolean(expandedPhotos[family])}
          onClick={() => setExpandedPhotos(previous => ({ ...previous, [family]: !previous[family] }))}>
          {expandedPhotos[family] ? '−' : '+'} {({ es: 'Referencias sin modelo', pt: 'Referências sem modelo', it: 'Articoli senza modello', de: 'Artikel ohne Modellnummer', ar: 'منتجات بدون رقم طراز' })[language] || 'Items without model numbers'} ({unnumbered.length})
        </button>}
        {unnumbered.length > 0 && (language === DEFAULT_LANGUAGE || expandedPhotos[family]) && <ul className="model-index-rest">{unnumbered.map((item, index) => <li key={`${item.key || item.name}-${index}`}><Link to={detailHref(item)}>{localizeProduct(item, language).name}</Link></li>)}</ul>}
      </div>;
    })}
  </section>;
}

function ProductsPage({ language, setLanguage, t }) {
  const location = useLocation();
  const navigate = useNavigate();
  const ui = productUi(language);
  const translate = (value) => translateStaticText(language, value);
  // Match the prerendered catalog on first render, then apply the URL filters below.
  const [activeFamily, setActiveFamily] = useState('All');
  const [activeBrand, setActiveBrand] = useState('');
  const [query, setQuery] = useState('');
  const [groupedItems, setGroupedItems] = useState(null);
  useEffect(() => { const params = new URLSearchParams(location.search); setActiveFamily(params.get('family') || 'All'); setActiveBrand(params.get('brand') || ''); setShowAll(false); }, [location.search]);
  const [showAll, setShowAll] = useState(false);
  const compactCode = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const codeQuery = compactCode(query);
  const filtered = useMemo(() => productsWithImages.filter((item) => (activeFamily === 'All' || item.family === activeFamily) && (!activeBrand || String(item.brand || '').toLowerCase() === activeBrand.toLowerCase()) && (`${item.model} ${item.name} ${item.fit} ${item.brand || ''}`.toLowerCase().includes(query.trim().toLowerCase()) ||
    (codeQuery && (compactCode(modelLabel(item)).includes(codeQuery) || compactCode(item.model).includes(codeQuery) ||
      (isAscoValve(item) && compactCode('ASCO ' + item.model).includes(codeQuery)))))), [activeFamily, activeBrand, query, productsWithImages.length]);
  const groups = useMemo(() => filtered.map((item, index) => ({ imageKey: `${item.family}|${item.productId || item.model}|${index}`, items: [item], primary: item, models: [item] })), [filtered]);
  const electric = activeFamily === 'Electric Motors';
  const showMotor = (activeFamily === 'All' || electric) && (!activeBrand || activeBrand.toLowerCase() === 'abb') && (!query.trim() || motorSearch(query));
  const total = groups.length + (showMotor ? 1 : 0);
  const visible = showAll ? groups : groups.slice(0, showMotor ? 7 : 8);
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="products-page"><div className="standalone-hero compact product-showcase-heading"><div className="product-heading-mark"><Boxes size={30} strokeWidth={1.8} /></div><div className="eyebrow amber"><span></span> B2B PRODUCT SOLUTIONS</div>{language==='en'?<><h1>Industrial parts<br /><em>catalog</em></h1><p>Search by part number, brand or component family. <Link style={{color:'inherit',textDecoration:'underline',fontWeight:700}} to="/quote">Send a parts list for pricing ↗</Link></p></>:<><h1>{t.heroTitle}<br /><em>{t.heroHighlight}</em></h1><p>{t.heroCopy}</p></>}</div>{language === 'en' && <BuyerLinks />}<div className="catalog-toolbar products-toolbar"><label className="search-box"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} /></label><div className="family-filters">{[...families, 'Electric Motors'].map((family) => <button type="button" key={family} className={activeFamily === family ? 'filter active' : 'filter'} onClick={() => { setActiveFamily(family); setActiveBrand(''); setShowAll(false); }} aria-pressed={activeFamily === family}>{family === 'Electric Motors' ? (language === 'ru' ? 'Электродвигатели' : 'Electric Motors') : localizedFamilyLabel(family, language)}</button>)}</div></div>{activeFamily !== 'All' && !electric && <FamilyBrandStrip family={activeFamily} language={language} activeBrand={activeBrand} />}<div className="products-result-bar"><span><b>{total}</b> {ui.groups}</span>{activeBrand && <span className="active-brand-note">{activeBrand} <Link to={`/products?family=${encodeURIComponent(activeFamily)}`} onClick={() => setActiveBrand('')}>×</Link></span>}<span>{showMotor && !groups.length ? (language==='ru'?'Подбор по коду ABB':'Select a series to request a quotation') : <>{ui.moq} / {ui.fob} · {ui.click}</>}</span></div>{query.trim() && !showMotor && groups.length <= 3 && (language === 'en' ?
    <QuickRFQ placement="catalog_search" expanded={!groups.length}
      initial={groups.length === 1 && compactCode(groups[0].primary.model) === codeQuery ? modelLabel(groups[0].primary) : query.trim().slice(0,160)}
      heading={groups.length ? 'Get pricing for your part' : 'No exact match? Request a part check'}
      hint="Keep the code as printed on the nameplate. For a project, add your total quantity and required delivery date." /> :
    <Link className="button primary" to={'/quote#' + (language === 'ru' ? 'lang=ru&' : '') + 'part=' + encodeURIComponent(query.trim().slice(0,160))}>{language === 'ru' ? 'Запросить цену' : translate('Request a quote')} →</Link>)}
  {total === 0 ? <div className="catalog-empty"><Search size={28} /><h2>{translate('No matching products yet')}</h2><p>{translate('Try a shorter model number, clear the family filter, or send the product image for a direct match.')}</p><button type="button" className="button primary" onClick={() => { setQuery(''); setActiveBrand(''); setActiveFamily('All'); navigate('/products'); }}>{translate('Clear filters')}</button></div> : <><div className="product-grid">{showMotor && <MotorCard query={query} russian={language==='ru'} />}{visible.map((group, index) => { const item=group.primary; return <Link className="product-card" key={group.imageKey} to={detailHref(item)}><div className="product-media"><img src={cardImage(item.image)} alt={`${item.model} ${item.name}`} width="424" height="424" loading={index > 2 ? 'lazy' : 'eager'} onError={(event) => { event.currentTarget.src = '/assets/images/placeholder.svg'; }} /><span className="card-index">0{index+1}</span>{group.models.length > 1 && <span className="model-count">{group.models.length} {translate('MODELS')}</span>}</div><div className="product-content"><div className="product-family">{localizedFamilyLabel(item.family, language)}</div><h3>{group.models.length > 1 ? `${modelLabel(item)} + ${group.models.length-1} ${MORE_WORD[language] || MORE_WORD.en}` : modelLabel(item)}</h3><p>{localizeProduct(item, language).name}<br /><span>{localizeProduct(item, language).fit}</span></p><div className="product-card-facts"><div><small>{ui.moq}</small><b>{termsByRequest(item) ? ui.onRequest : bareTerm(translateStaticText(language, item.moq)) || ui.onRequest}</b></div><div><small>{translate('PRICE')}</small><b>{termsByRequest(item) ? (language === 'en' ? 'Request a quote' : ui.onRequest) : bareTerm(translateStaticText(language, item.price)) || ui.onRequest}</b></div><div><small>{translate('TYPE')}</small><b>{localizedFamilyLabel(item.family, language)}</b></div></div><span className="product-card-cta">{group.models.length > 1 ? (CARD_VIEW_ALL[language] || CARD_VIEW_ALL.en).replace('{n}', group.models.length) : translate('Open product page')} <ArrowUpRight size={15} /></span></div></Link>})}</div>{total > 8 && <button className="view-more-button" type="button" onClick={() => setShowAll((value) => !value)}>{showAll ? 'Show less' : 'View More'}</button>}{filtered.length > 0 && <ModelIndex items={filtered} language={language} />}</>}</main>{groupedItems && <ProductGroupModal items={groupedItems} onClose={() => setGroupedItems(null)} onSelect={(item) => { setGroupedItems(null); navigate(detailHref(item)); }} />}</div>;
}

function termsByRequest(item) {
  return item.quoteOnly || isAscoValve(item) || /^Rosemount\s+8750W$/i.test(String(item.model || '').trim());
}
function isAscoValve(item) {
  return /valve/i.test(item.family) && (/\bASCO\b/i.test(item.brand || '') || /^ASCO\b/i.test(item.model || ''));
}
function ascoFirst(a, b) {
  const rank = item => !isAscoValve(item) ? 0 : /(?:8210|8320|551|238)/i.test(item.model) ? 2 : 1;
  return rank(b) - rank(a);
}
function HomeCatalogSections({ t, language }) {
  const navigate = useNavigate();
  const ui = productUi(language);
  const translate = (value) => translateStaticText(language, value);
  const [expanded, setExpanded] = useState({});
  const categoryGroups = useMemo(() => families.slice(1).sort((a,b) => Number(b === 'Solenoid Valves') - Number(a === 'Solenoid Valves')).map((family) => {
    const items = productsWithImages.filter((item) => item.family === family).sort(ascoFirst);
    const groups = items.map((item, index) => ({ imageKey: `${family}|${item.productId || item.model}|${index}`, primary: item, models: [item] }));
    return { family, groups };
  }).filter((section) => section.groups.length), [productsWithImages.length]);
  const openDetail = (item) => navigate(detailHref(item));
  return <section className="home-category-catalog" data-component="home-category-catalog">
    <div className="home-category-intro"><div className="product-heading-mark"><Boxes size={28} strokeWidth={1.8} /></div><div><div className="eyebrow"><span></span> {translate('B2B PRODUCT SOLUTIONS')}</div><h2>{translate('Explore by')} <em>{translate('product family.')}</em></h2><p>{language === 'en' ? <>Compare parts by family or <Link to="/quote" style={{textDecoration:'underline'}}>request a quote for multiple models</Link>.</> : translate('Four representative product images per category, followed by the next category route.')}</p></div></div>
    {categoryGroups.map(({ family, groups }) => { const isExpanded = expanded[family]; const visible = isExpanded ? groups : groups.slice(0, 4); return <section className="home-category-block" key={family}>
      <div className="home-category-heading"><div><div className="eyebrow"><span></span> {translate('PRODUCT FAMILY')}</div><h3>{localizedFamilyLabel(family, language)}</h3><FamilyBrandStrip family={family} language={language} compact /></div><Link to={`/products?family=${encodeURIComponent(family)}`} className="home-category-link">{translate('Open category')} <ArrowUpRight size={15} /></Link></div>
      <div className="product-grid">{visible.map((group, index) => { const item = group.primary; return <Link className="product-card" key={group.imageKey} to={detailHref(group.models[0] || group.primary)}>
        <div className="product-media"><img src={cardImage(item.image)} alt={`${item.model} ${item.name}`} width="424" height="424" loading="lazy" onError={(event) => { event.currentTarget.src = '/assets/images/placeholder.svg'; }} /><span className="card-index">{String(index + 1).padStart(2, '0')}</span>{group.models.length > 1 && <span className="model-count">{group.models.length} {translate('MODELS')}</span>}</div>
        <div className="product-content"><div className="product-family">{localizedFamilyLabel(family, language)}</div><h3>{modelLabel(item)}</h3><p>{localizeProduct(item, language).name}<br /><span>{localizeProduct(item, language).fit}</span></p><div className="product-card-facts"><div><small>{translate('PRICE')}</small><b>{termsByRequest(item) ? (language === 'en' ? 'Request a quote' : ui.onRequest) : bareTerm(translateStaticText(language, item.price)) || ui.onRequest}</b></div><div><small>{ui.moq}</small><b>{termsByRequest(item) ? ui.onRequest : bareTerm(translateStaticText(language, item.moq)) || ui.onRequest}</b></div></div><span className="product-card-cta">{ui.open} <ArrowUpRight size={15} /></span></div>
      </Link>; })}</div>
      {groups.length > 4 && <button type="button" className="view-more-button" onClick={() => setExpanded((state) => ({ ...state, [family]: !isExpanded }))}>{isExpanded ? translate('Show less') : translate('View More')}</button>}
    </section>; })}
  </section>;
}
const STRUCTURED_PAGE_DATA = {
  about: {
    kicker: 'ABOUT SUNSHINE PARTS', title: 'A clearer route to', accent: 'the right component.',
    intro: 'Sunshinepower (Wuxi) Co., Ltd. supplies ASCO solenoid valves, hydraulic and pneumatic parts for distributors, plant maintenance teams and equipment manufacturers.',
    image: '/assets/images/inspection-workflow-v1.webp',
    cards: [['Supplier focus', 'Hydraulic pumps, valves and pneumatic components organized around product family and model.'], ['Information first', 'Product images, source references and available catalog fields stay connected to the inquiry path.'], ['Direct communication', 'Share the model, application, quantity and destination so the next quotation step is clear.']],
    steps: [['01', 'Start with the model', 'Use a part number, product family, photo or machine application.'], ['02', 'Confirm the requirement', 'Add quantity, destination and the operating details available to you.'], ['03', 'Open the quotation route', 'Send the request through the inquiry form or WhatsApp.'], ['04', 'Keep the context together', 'The selected product and model remain visible during the conversation.']],
    faqs: [['What information should I send first?', 'A model number, nameplate photo, product image or application description is a useful starting point.'], ['Can I ask about a replacement component?', 'Yes. Include the original model, machine application and quantity so the request can be reviewed.'], ['Where can I contact SUNSHINE PARTS?', 'Use the inquiry form, wxldpack@gmail.com or WhatsApp +86 133 8223 0654.']]
  },
  solutions: {
    kicker: 'PROCUREMENT SOLUTIONS', title: 'Industrial parts for', accent: 'bulk and project orders.',
    intro: 'Request ASCO valves, hydraulic parts and automation components in one list. Choose your purchasing type to see which details to include.',
    image: '/assets/images/category-pump-representative.webp',
    cards: [['Replacement sourcing', 'Start from a model or nameplate image when a machine needs a replacement component.'], ['OEM and project supply', 'Share drawings, quantities and interface details when the requirement is project-specific.'], ['Maintenance support', 'Organize repeat purchasing around the same model, product family and application context.']],
    steps: [['01', 'Define the equipment', 'Tell us whether the part is used in mobile machinery, industrial equipment or another system.'], ['02', 'Describe the conditions', 'Include pressure, flow, temperature, medium, interface or dimensions when available.'], ['03', 'Select the route', 'Move from a product family to an exact model or a focused sourcing request.'], ['04', 'Request confirmation', 'Use the RFQ route to confirm availability, commercial terms and technical fit.']],
    faqs: [['Do I need every technical parameter?', 'No. Start with the model or a photo, then add any operating details you already have.'], ['Can you review a drawing or photo?', 'Attach the available file or image through the inquiry route and describe the application.'], ['Can I request a specific quantity?', 'Yes. Quantity and destination are important parts of the quotation request.']]
  },
  discover: {
    kicker: 'DISCOVER SUNSHINE PARTS', title: 'From product discovery', accent: 'to a focused inquiry.',
    intro: 'Explore the catalog, factory workflow and buyer information in one connected path. The goal is simple: reduce uncertainty before you ask for a quotation.',
    image: '/assets/images/inspection-workflow-v1.webp',
    cards: [['Browse by family', 'Move through hydraulic and pneumatic categories instead of searching an unstructured list.'], ['Review the visual', 'Use the local product image and model context as a starting point for selection.'], ['Ask with context', 'Carry the model, quantity, application and destination into the RFQ conversation.']],
    steps: [['01', 'Browse', 'Open Products and filter by family or search by model.'], ['02', 'Compare', 'Review the image, model and available catalog fields on the product route.'], ['03', 'Clarify', 'Add photos, application details or the specific question you need answered.'], ['04', 'Connect', 'Submit an inquiry or start a WhatsApp conversation.']],
    faqs: [['Are all technical fields complete for every product?', 'Catalog fields vary by source record. Missing information should be confirmed through inquiry rather than assumed.'], ['Can I browse by category?', 'Yes. Products are grouped by family and the homepage also presents category sections.'], ['How do I start a general request?', 'Use Request a Quote and describe the component, quantity and destination.']]
  },
  industries: {
    kicker: 'INDUSTRIES', title: 'Components for', accent: 'real working environments.',
    intro: 'Product selection changes with the equipment and operating conditions. Use these application pathways to start a more useful product conversation.',
    image: '/assets/images/category-cylinder-representative.webp',
    cards: [['Construction equipment', 'Hydraulic pumps, valves and cylinders for mobile machinery sourcing and maintenance.'], ['Industrial automation', 'Valves, actuators and air-control components for equipment and control systems.'], ['Agriculture and material handling', 'Component routes organized around machines, replacement needs and repeat purchasing.'], ['Aftermarket distribution', 'Model-led product discovery for distributors and service teams supporting end users.']],
    steps: [['01', 'Identify the machine', 'Name the equipment, system or application where the component is used.'], ['02', 'Share the conditions', 'Pressure, flow, temperature, medium, interface and installation space help narrow the route.'], ['03', 'Review the product family', 'Open the relevant hydraulic or pneumatic category and compare available models.'], ['04', 'Submit the requirement', 'Request a quote with quantity, destination and any available reference material.']],
    faqs: [['Which industries can you support?', 'The catalog is organized for construction equipment, industrial systems, agriculture, material handling and aftermarket sourcing.'], ['What if my application is not listed?', 'Send the machine and component details through the inquiry route for a direct review.'], ['Do application cards represent guaranteed fit?', 'No. They are starting points. Final model and technical fit should be confirmed for each request.']]
  },
  cases: {
    kicker: 'SAMPLE PURCHASE REQUESTS', title: 'Industrial parts', accent: 'RFQ examples.',
    intro: 'Use these sample requests to prepare an order for replacement valves, scheduled maintenance or a project bid. Replace the example quantities and destinations with your own.',
    image: '/assets/videos/production-line.mp4',
    cards: [['ASCO replacement valve', 'Please quote 12 ASCO G551A001MS valves for delivery to Toronto, Canada. Check the coil marking against the attached nameplate. Quote the specified brand only and confirm the earliest dispatch date.'], ['Distributor replenishment', 'Please quote 48 valves for our first order to Houston, USA. Show pricing for a quarterly release of 48 and an annual total of 192. List any alternatives separately with the complete model code.'], ['EPC tender', 'Please keep the line numbers from our attached parts list. Include the datasheet reference and lead time for each line. Flag any deviations. Our bid closes on the date and time shown in the RFQ, Moscow time.']],
    steps: [['01', 'Context', 'Describe the machine, maintenance task or new project.'], ['02', 'Requirement', 'List the model, quantity, operating conditions and target destination.'], ['03', 'Review', 'Use the relevant product route or send the complete requirement by RFQ.'], ['04', 'Next action', 'Continue with technical clarification and commercial confirmation.']],
    faqs: [['Are these customer case studies?', 'They are application pathways based on the sourcing process, not claims about a named customer or guaranteed result.'], ['Can I submit an existing part photo?', 'Yes. A clear product or nameplate photo can help structure the request.'], ['What should a project inquiry include?', 'Include drawings or photos, quantity, application, operating conditions and destination when available.']]
  },
  certifications: {
    kicker: 'QUALITY DOCUMENTATION', title: 'Product documents', accent: 'and inspection requests.',
    intro: 'List any required certificates, drawings or inspection reports in your RFQ. Availability and scope must be confirmed for each model before you place an order.',
    image: '/assets/images/inspection-workflow-v1.webp',
    cards: [['Product records', 'Review model, source title, image and available catalog fields before opening an inquiry.'], ['Technical confirmation', 'Use the RFQ route to confirm pressure, flow, interface, material or other product-specific requirements.'], ['Document request', 'Ask for the relevant technical or quality document when it is required for your project.']],
    steps: [['01', 'Check the product', 'Start with the model, family and available source information.'], ['02', 'List the requirement', 'Tell us which technical, inspection or compliance information is needed.'], ['03', 'Request documents', 'Ask for the applicable file or confirmation instead of relying on an unverified badge.'], ['04', 'Confirm scope', 'Make sure any document applies to the selected model, batch or project requirement.']],
    faqs: [['Can I request a particular certificate?', 'Yes. Provide the model, applicable standard and any required issuing body. Wait for confirmation that the document covers your exact configuration.'], ['Can I request an inspection document?', 'Yes. Include the selected model, order context and the document requirement in your inquiry.'], ['Are representative images proof of certification?', 'No. Representative visuals are for category orientation only and are not compliance evidence.']]
  },
  contact: {
    kicker: 'CONTACT SUNSHINE PARTS', title: 'Bring the requirement', accent: 'to the right team.',
    intro: 'Send a model, application, quantity or photo. The contact route is designed for product selection, replacement sourcing, project requests and after-sales questions.',
    image: '/assets/images/inspection-workflow-v1.webp',
    cards: [['Email', 'wxldpack@gmail.com'], ['WhatsApp', '+86 133 8223 0654'], ['Useful attachments', 'Nameplate photos, product images, drawings, model lists or application notes.']],
    steps: [['01', 'Describe the need', 'Tell us the product family, model or machine application.'], ['02', 'Add the purchasing context', 'Include quantity, destination and target timing if available.'], ['03', 'Attach supporting material', 'Use a photo, drawing or model list when it helps identify the component.'], ['04', 'Choose a contact route', 'Submit the inquiry form, email the team or start WhatsApp.']],
    faqs: [['What should a quotation request include?', 'Model or part number, quantity, destination, application and any photo or drawing you have.'], ['Can I send a general question?', 'Yes. Open a general inquiry and explain what you need to source or confirm.'], ['Is the email address active?', 'The current inquiry email is wxldpack@gmail.com.']]
  }
};

function StructuredFooter() {
  return <footer className="structured-footer"><div className="structured-footer-brand"><img src="/assets/images/sunshine-parts-mark.webp" width="128" height="92" alt="SUNSHINE PARTS logo" /><span className="brand-wordmark"><em>SUNSHINE</em> PARTS</span><p>Hydraulic and pneumatic component sourcing for global machinery buyers.</p></div><div><b>Explore</b><Link to="/products">Products</Link><Link to="/solutions">Solutions</Link><Link to="/industries">Industries</Link><Link to="/blog">Buyer notes</Link><Link to="/cases">RFQ examples</Link></div><div><b>Quality &amp; support</b><Link to="/about">About Us</Link><Link to="/certifications">Quality information</Link><Link to="/contact">Contact Us</Link><Link to="/quote">Request a Quote</Link></div><div><b>Direct contact</b><a href="mailto:wxldpack@gmail.com">wxldpack@gmail.com</a><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">+86 133 8223 0654</a><a href={WECHAT_LINK} target="_blank" rel="noreferrer">WeChat</a><small>Use the model, quantity and destination when possible.</small></div></footer>;
}

function ProfessionalExtras({ type, data, openInquiry, t }) {
  const extras = {
    about: <><section className="pro-value-section"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> WHY BUYERS USE THIS ROUTE</div><h2>Less searching.<br /><em>More useful context.</em></h2><p>Tell us which lines require the original brand, which allow alternatives and which need technical documents before approval.</p></div><div className="pro-value-grid"><article><b>01</b><h3>Product family first</h3><p>Start with pumps, valves, solenoid valves, pneumatic valves or cylinders before narrowing to a model.</p></article><article><b>02</b><h3>Model-led conversation</h3><p>Keep the model, image, application and available catalog information connected to the inquiry.</p></article><article><b>03</b><h3>Buyer-ready request</h3><p>Use quantity, destination and operating details to make the quotation request easier to review.</p></article><article><b>04</b><h3>Direct contact</h3><p>Move from the catalog to email, WhatsApp or the focused RFQ form without losing the product context.</p></article></div></section><section className="pro-audience-band"><div><div className="eyebrow amber"><span></span> BUILT FOR</div><h2>Maintenance teams.<br /><em>Distributors. Project buyers.</em></h2></div><p>Whether you are replacing a component, organizing repeat purchasing or reviewing a project requirement, start with the information already available to you.</p><button className="button primary" onClick={openInquiry}>{t.quote} <ArrowUpRight size={16} /></button></section></>,
    solutions: <><section className="solution-inputs-section"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> REQUEST CHECKLIST</div><h2>What to include<br /><em>with your parts list.</em></h2></div><div className="solution-input-grid"><article><Crosshair size={22} /><h3>Identity</h3><p>Model number, series, nameplate photo, original image or source reference.</p></article><article><Boxes size={22} /><h3>Application</h3><p>Machine type, system role, installation position and the reason for replacement.</p></article><article><ShieldCheck size={22} /><h3>Operating conditions</h3><p>Pressure, flow, temperature, medium, interface and dimensions when available.</p></article><article><MessageCircle size={22} /><h3>Commercial requirement</h3><p>Quantity, destination, target timing and whether the request is OEM, aftermarket or project-related.</p></article></div></section><section className="solution-note-band"><div><b>YOU DO NOT NEED EVERY FIELD TO START</b><span>Send the model or photo first, then clarify the remaining details through the RFQ conversation.</span></div><a className="button primary" href="/cases">See RFQ examples <ArrowUpRight size={16} /></a></section></>,
    industries: <><section className="industry-needs-section"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> APPLICATION LENSES</div><h2>Choose by the<br /><em>problem behind the part.</em></h2></div><div className="industry-needs-grid"><article><b>MOBILE MACHINERY</b><h3>Replacement and uptime</h3><p>Start with the machine model, original component, working conditions and quantity needed for maintenance.</p><Link to="/products">Explore hydraulic range <ArrowUpRight size={15} /></Link></article><article><b>INDUSTRIAL SYSTEMS</b><h3>Control and integration</h3><p>Share interface, installation space, operating medium and system function when selecting valves or actuators.</p><Link to="/products">Explore control components <ArrowUpRight size={15} /></Link></article><article><b>DISTRIBUTION</b><h3>Repeatable product routes</h3><p>Keep model, image, source reference and purchasing context organized for repeat customer requests.</p><Link to="/quote">Discuss a supply route <ArrowUpRight size={15} /></Link></article></div></section><section className="industry-question-band"><div><div className="eyebrow amber"><span></span> NOT SURE WHERE TO START?</div><h2>Send the machine context.<br /><em>We will start with the part.</em></h2></div><button className="button primary" onClick={openInquiry}>Start an application inquiry <ArrowUpRight size={16} /></button></section></>,
    cases: <><section className="case-framework-section"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> HOW TO FRAME A REQUEST</div><h2>Turn a problem into<br /><em>a reviewable brief.</em></h2><p>For each line, identify the part, quantity and destination. Include the delivery date if downtime or a tender deadline affects your order.</p></div><div className="case-framework-grid"><article><b>01 · CHALLENGE</b><h3>What is happening?</h3><p>Replacement need, maintenance issue, new project or recurring purchase requirement.</p></article><article><b>02 · INFORMATION</b><h3>What do you know?</h3><p>Model, photo, drawing, application, operating condition, quantity and destination.</p></article><article><b>03 · NEXT ACTION</b><h3>What should be confirmed?</h3><p>Product fit, available commercial fields, technical documents or a focused quotation route.</p></article></div></section><section className="case-trust-band"><div><div className="eyebrow amber"><span></span> BRAND REQUIREMENTS</div><h2>Original brand<br /><em>or an alternative?</em></h2></div><p>The quote form defaults to the specified brand. Choose separate alternative pricing if your purchasing rules permit substitutions.</p><button className="button primary" onClick={openInquiry}>Ask about one item <ArrowUpRight size={16} /></button></section></>,
    certifications: <><section className="quality-workflow-section"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> DOCUMENT CONTROL</div><h2>Keep quality information<br /><em>specific and traceable.</em></h2><p>Quality communication becomes more useful when the document is connected to the exact model, order or project requirement.</p></div><div className="quality-workflow-grid"><article><b>01</b><h3>Identify the model</h3><p>Confirm product family, model or series before asking for a document.</p></article><article><b>02</b><h3>Define the scope</h3><p>Explain whether you need a test report, material record, inspection file or other technical information.</p></article><article><b>03</b><h3>Request the file</h3><p>Use the inquiry route and include the purchasing context needed for review.</p></article><article><b>04</b><h3>Confirm applicability</h3><p>Check that the document applies to the selected model, batch or project requirement.</p></article></div></section><section className="quality-request-band"><div><div className="eyebrow amber"><span></span> QUALITY REQUEST</div><h2>Need a document<br /><em>for a specific model?</em></h2></div><a className="button primary" href="/quote#documents">Request documents <ArrowUpRight size={16} /></a></section></>,
    contact: <><section className="contact-message-section"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> MAKE THE FIRST MESSAGE USEFUL</div><h2>A few details can<br /><em>save several follow-ups.</em></h2><p>You can start with only a model or image. Add the fields below when they are available.</p></div><div className="contact-message-card"><div><span>PRODUCT</span><b>Model, series or product family</b></div><div><span>APPLICATION</span><b>Machine and system role</b></div><div><span>COMMERCIAL</span><b>Quantity and destination</b></div><div><span>SUPPORTING FILE</span><b>Photo, drawing or model list</b></div><button className="button primary" onClick={openInquiry}>Open RFQ form <ArrowUpRight size={16} /></button></div></section><section className="contact-route-band"><div><div className="eyebrow amber"><span></span> CHOOSE YOUR ROUTE</div><h2>Email for documents.<br /><em>WhatsApp for a quick start.</em></h2></div><div className="contact-route-links"><a href="mailto:wxldpack@gmail.com">Email SUNSHINE PARTS <ArrowUpRight size={16} /></a><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">Open WhatsApp <ArrowUpRight size={16} /></a></div></section></>
  };
  return extras[type] || null;
}

function StructuredPage({ type, language, setLanguage, t }) {
  const [selected, setSelected] = useState(null);
  const data = STRUCTURED_PAGE_DATA[type] || STRUCTURED_PAGE_DATA.about;
  const openInquiry = () => setSelected({ model:'', name:`${data.kicker} inquiry` });
  const commonCta = <section className="structured-cta" data-component="cta"><div><div className="eyebrow amber"><span></span> SUNSHINE PARTS</div><h2>Have a model or<br /><em>project requirement?</em></h2><p>Send the full part number, quantities and destination. Specify whether you need the named brand only or a separate quote for alternatives.</p></div><div className="structured-actions"><button className="button primary" onClick={openInquiry}>{t.open} <ArrowUpRight size={17} /></button><a className="button whatsapp" href={`https://wa.me/${WHATSAPP}?text=Hello%20SUNSHINE%20PARTS%2C%20I%20would%20like%20to%20discuss%20a%20component%20requirement.`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> {t.whatsapp}</a></div></section>;
  const page = {
    about: <><section className="about-intro-panel"><div><div className="eyebrow amber"><span></span> COMPANY PROFILE</div><h2>Built around the part<br /><em>you need to source.</em></h2><p>Send your part numbers and quantities in one request. For replacement valves, attach a nameplate photo so the full suffix and coil markings can be checked before quotation.</p></div><div className="about-commitments"><div><b>01</b><span>Full model and suffix check</span></div><div><b>02</b><span>Separate alternative pricing</span></div><div><b>03</b><span>Multi-item quotation requests</span></div></div></section><section className="about-timeline"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> HOW WE WORK</div><h2>From part number<br /><em>to quotation.</em></h2></div><div className="about-timeline-list">{data.steps.map(([number, heading, body]) => <article key={number}><b>{number}</b><div><h3>{heading}</h3><p>{body}</p></div></article>)}</div></section></>,
    solutions: <><BuyingOptions russian={language==='ru'} /><section className="solution-callout"><div><div className="eyebrow amber"><span></span> TECHNICAL INPUTS</div><h2>Ordering ASCO valves?<br /><em>Check the suffix.</em></h2></div><p>Include the full valve code, coil voltage and AC or DC marking. If a label is hard to read, attach a close-up photo. <a href="/asco-551-series" style={{color:'inherit',textDecoration:'underline'}}>551 series</a> · <a href="/asco-8210-series" style={{color:'inherit',textDecoration:'underline'}}>8210 series</a> · <a href="/asco-8320-series" style={{color:'inherit',textDecoration:'underline'}}>8320 series</a></p></section></>,
    industries: <><section className="industry-board"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> EQUIPMENT CONTEXT</div><h2>Where the component<br /><em>does the work.</em></h2></div><div className="industry-grid">{data.cards.map(([heading, body], index) => <article key={heading} className={`industry-card industry-card-${index + 1}`}><span>0{index + 1}</span><h3>{heading}</h3><p>{body}</p><Link to="/products">Browse product route <ArrowUpRight size={15} /></Link></article>)}</div></section><section className="industry-rfq-strip"><div><b>WHAT TO SEND</b><span>Machine / model / operating condition / quantity / destination</span></div><Link className="button primary" to="/quote">Get an application review <ArrowUpRight size={16} /></Link></section></>,
    cases: <section className="case-ledger"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> SAMPLE RFQS</div><h2>Three examples for<br /><em>your next order.</em></h2><p>Use the closest example as a starting point. Each link opens a blank parts list with the purchasing type already selected.</p></div><div className="case-list">{data.cards.map(([heading, body], index) => <article key={heading}><div className="case-index">0{index + 1}</div><div className="case-content"><span>EXAMPLE RFQ</span><h3>{heading}</h3><p>{body}</p><a href={'/quote#buyer='+['mro','distributor','epc'][index]}>Start a similar RFQ <ArrowUpRight size={15} /></a></div><button type="button" className="case-arrow" onClick={()=>window.location.assign('/quote#buyer='+['mro','distributor','epc'][index])} aria-label={`Discuss ${heading}`}><ArrowUpRight size={24} /></button></article>)}</div></section>,
    certifications: <><section className="quality-dashboard"><div className="structured-section-heading"><div className="eyebrow amber"><span></span> QUALITY &amp; DOCUMENTS</div><h2>Evidence should be<br /><em>specific to the part.</em></h2><p>State which documents you need for technical approval, which must accompany the shipment and whether you need a particular language.</p></div><div className="quality-columns"><article><ShieldCheck size={26} /><h3>Technical datasheet</h3><p>For ASCO valves, specify the complete code, coil voltage, port size and connection type.</p><span>MODEL REVIEW</span></article><article><Crosshair size={26} /><h3>Inspection report</h3><p>Identify the test method, acceptance criteria and any witness requirements before ordering.</p><span>INSPECTION SCOPE</span></article><article><Upload size={26} /><h3>Certificate of conformity</h3><p>Include the required standard, revision and any lot or serial number traceability requirements.</p><span>CONFIRM AVAILABILITY</span></article></div></section><section className="quality-boundary"><div><div className="eyebrow amber"><span></span> BEFORE ORDERING</div><h2>Check the scope<br /><em>of each document.</em></h2></div><p>Match the model, issuing body and validity dates to your specification. For batch-specific records, ask when they can be issued and which order or lot they will cover.</p><a className="button primary" href="/quote#documents">List required documents <ArrowUpRight size={16} /></a></section></>,
    contact: <><section className="contact-desk"><div className="contact-details"><div className="eyebrow amber"><span></span> DIRECT CONTACT</div><h2>Talk to the team<br /><em>with the details you have.</em></h2><p>Use email or WhatsApp for a quick start, or open the RFQ route when you have a model, quantity and destination ready.</p><div className="contact-lines"><a href="mailto:wxldpack@gmail.com"><span>EMAIL</span><b>wxldpack@gmail.com</b><ArrowUpRight size={17} /></a><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer"><span>WHATSAPP</span><b>+86 133 8223 0654</b><ArrowUpRight size={17} /></a></div><div className="contact-wechat-card"><img src={WECHAT_QR} alt="SUNSHINE PARTS WeChat QR code" /><div><b>WeChat</b><span>Scan with WeChat, or open the code on a phone and long-press to scan. Send the model, quantity and destination.</span><a href={WECHAT_LINK} target="_blank" rel="noreferrer">Open in WeChat <ArrowUpRight size={14} /></a></div></div></div><div className="contact-checklist"><h3>RFQ checklist</h3>{data.steps.map(([number, heading, body]) => <div key={number}><b>{number}</b><span><strong>{heading}</strong><small>{body}</small></span></div>)}<button className="button primary" onClick={openInquiry}>{t.quote} <ArrowUpRight size={17} /></button></div></section><section className="contact-attachments"><div className="attachment-icon"><Upload size={26} /></div><div><div className="eyebrow amber"><span></span> SUPPORTING MATERIAL</div><h2>Send photos, drawings<br /><em>or model lists.</em></h2><p>Nameplate photos, product images, drawings and application notes can make the first conversation more focused.</p></div></section></>
  }[type] || <section className="structured-section structured-overview"><div className="structured-card-grid">{data.cards.map(([heading, body]) => <article key={heading}><h3>{heading}</h3><p>{body}</p></article>)}</div></section>;
  return <div className={`site-shell structured-shell page-${type}`}><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="structured-page" data-page={type}><section className="structured-hero structured-hero-text-only" data-component="structured-hero"><div className="structured-hero-copy"><div className="eyebrow amber"><span></span> {data.kicker}</div><h1>{data.title}<br /><em>{data.accent}</em></h1><p>{data.intro}</p><div className="structured-actions">{language==='en'||language==='ru'?<Link className="button primary" to="/quote">{language==='ru'?'Запросить цены':'Send a parts list'} <ArrowUpRight size={17}/></Link>:<button className="button primary" onClick={openInquiry}>{t.quote} <ArrowUpRight size={17} /></button>}<Link className="button secondary" to="/products">{t.explore} <ArrowUpRight size={17} /></Link></div>
      {type==='about' && ['en','fr','ru'].includes(language) && (
        <nav style={{display:'flex',flexWrap:'wrap',gap:'8px 18px',marginTop:18,color:'#fff',fontSize:16}}>
          <a style={{color:'inherit',textDecoration:'underline'}} href={language==='ru'?'/elektromagnitnye-klapany-asco':'/asco-solenoid-valves'}>{language==='ru'?'Клапаны ASCO':language==='fr'?'Électrovannes ASCO (EN)':'All ASCO valves'}</a>
          {language!=='ru' && <>
            <a style={{color:'inherit',textDecoration:'underline'}} href="/asco-551-series">{language==='fr'?'ASCO 551 (EN)':'ASCO 551 actuator valves'}</a>
            <a style={{color:'inherit',textDecoration:'underline'}} href="/asco-8320-series">{language==='fr'?'ASCO 8320 (EN)':'ASCO 8320 3-way valves'}</a>
          </>}
        </nav>
      )}
    </div></section>{page}<ProfessionalExtras type={type} data={data} openInquiry={openInquiry} t={t} /><section className="structured-faq professional-faq" data-component="faq"><div><div className="eyebrow amber"><span></span> BUYER FAQ</div><h2>Before you<br /><em>send the request.</em></h2><p className="faq-support">Clear answers help buyers prepare a more useful first message.</p></div><div className="faq-list">{data.faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</div></section>{commonCta}</main><StructuredFooter />{selected && <InquiryModal product={selected} copy={t} onClose={() => setSelected(null)} />}</div>;
}

function LegalPage({ type, language, setLanguage, t }) {
  const content = {
    privacy: {
      kicker: 'PRIVACY POLICY',
      title: 'How we handle',
      accent: 'your inquiry data.',
      updated: 'Last updated: December 2026',
      sections: [
        ['Information we collect', 'When you send an inquiry we collect the details you enter: name, company, work email, phone or WhatsApp number, product model, quantity, destination, your message and any photo or drawing you attach. We also collect standard technical data such as browser type, approximate region and pages visited.'],
        ['Why we use it', 'We use your details only to answer your request, prepare a quotation, confirm technical fit and follow up on the order discussion. We do not sell or rent your information.'],
        ['Who can see it', 'Inquiry details are available to our sales team and to the service providers that deliver our email and website hosting. They process the data on our instructions only.'],
        ['How long we keep it', 'Inquiry records are kept for as long as needed to support the commercial relationship, and are deleted on request where no legal obligation requires us to retain them.'],
        ['Cookies and analytics', 'The site uses only the cookies required to operate. If analytics is enabled, it is used in aggregate to understand which pages help buyers; you can block cookies in your browser without losing access to the catalog.'],
        ['Your choices', 'You can ask us to access, correct or delete the information you sent. Write to the address in the footer and we will respond within a reasonable period.']
      ]
    },
    terms: {
      kicker: 'TERMS OF USE',
      title: 'Terms for using',
      accent: 'this website.',
      updated: 'Last updated: December 2026',
      sections: [
        ['Catalog information', 'Product pages describe component families, models and the information available in our current records. Images may be representative. Final specifications, dimensions, materials and fit must be confirmed in writing for the selected model before an order is placed.'],
        ['Model and brand references', 'Model numbers are shown to describe the component being offered. Any brand or trademark referenced anywhere on this site remains the property of its owner and is used only for identification and compatibility purposes; it does not indicate affiliation, authorization or endorsement.'],
        ['Quotations', 'Prices, MOQ and lead times shown on the site are indicative. A quotation becomes binding only when issued in writing by Sunshinepower (Wuxi) Co., Ltd. and accepted by the buyer within its stated validity.'],
        ['Orders and delivery', 'Incoterms, payment terms, packaging, documentation and shipping schedules are agreed per order. Risk passes according to the agreed Incoterm.'],
        ['Intellectual property', 'The layout, text and images on this site belong to Sunshinepower (Wuxi) Co., Ltd. or are used with permission. They may not be copied for commercial use without written consent.'],
        ['Liability', 'We aim to keep the catalog accurate but do not warrant that every record is complete or error free. We are not liable for indirect losses arising from reliance on site content alone.'],
        ['Governing law', 'These terms are governed by the laws of the People\'s Republic of China. Disputes are subject to the jurisdiction of the competent court at our registered place of business.']
      ]
    }
  }[type];
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="standalone-page"><section className="standalone-hero"><div className="eyebrow amber"><span></span> {content.kicker}</div><h1>{content.title}<br /><em>{content.accent}</em></h1><p>{content.updated}</p></section><section className="legal-body">{content.sections.map(([heading, body]) => <article key={heading}><h2>{heading}</h2><p>{body}</p></article>)}</section></main></div>;
}

function NotFoundPage({ language, setLanguage, t }) {
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="standalone-page"><section className="standalone-hero"><div className="eyebrow amber"><span></span> 404 / PAGE NOT FOUND</div><h1>This page is not<br /><em>in the catalog.</em></h1><p>The address may have changed. Start from the product catalog, or send us the model and we will point you to the right page.</p><div className="standalone-actions"><Link className="button primary" to="/products">{t.explore} <ArrowUpRight size={17} /></Link><Link className="button secondary" to="/quote">{t.quote} <MessageCircle size={17} /></Link></div></section></main></div>;
}

function BlogIndexPage({ language, setLanguage, t }) {
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="blog-page"><section className="blog-hero"><div className="eyebrow amber"><span></span> BUYER NOTES</div><h1>What buyers ask<br /><em>before they order.</em></h1><p>Short, practical notes on identifying a component, checking whether a replacement fits and preparing a quotation request. Use the sample requests to describe the part you need.</p></section><section className="blog-list">{POSTS.filter(post => !post.englishOnly || language === 'en').map((post) => <article className="blog-card" key={post.slug}><div className="blog-card-meta"><span>{post.kicker}</span><time dateTime={post.date}>{post.date}</time></div><h2><Link to={postHref(post)}>{post.title}</Link></h2><p>{post.description}</p><Link className="text-action" to={postHref(post)}>Read the note <ArrowUpRight size={15} /></Link></article>)}</section></main><StructuredFooter /></div>;
}

function BlogPostPage({ post, language, setLanguage, t }) {
  if (language === 'en' && post.slug === '4v310-08-vs-4v310-10-solenoid-valve') {
    post = { ...post, example: 'Please quote the exact model on my label: [full valve code]. Quantity: […]. Coil voltage and AC/DC: […]. Destination: […]. Please flag any differences in port threads, mounting or coil specifications before quoting a substitute.',
      related: [...post.related.filter(link => !link.href.includes('/quote')), ...['4V310-08','4V310-10'].map(code => ({label:'Quote '+code,href:'/quote#part='+code}))] };
  }
  const others = POSTS.filter((item) => item.slug !== post.slug && (!item.englishOnly || language === 'en')).slice(0, 2);
  return <div className="site-shell"><SiteHeader language={language} setLanguage={setLanguage} t={t} /><main className="blog-post"><div className="detail-breadcrumb"><Link to="/blog">Buyer notes</Link><span>›</span><strong>{post.kicker}</strong></div><article><header className="blog-post-head"><div className="blog-card-meta"><span>{post.kicker}</span><time dateTime={post.date}>{post.date}</time></div><h1>{post.title}</h1><p className="blog-post-intro">{post.intro}</p></header>
    {language === 'en' && post.slug === 'rosemount-8750w-model-code-read-the-tag-before-the-data-sheet' &&
      <QuickRFQ placement="8750w_guide" initial="Rosemount 8750W" heading="Request a Rosemount 8750W quote or data sheet"
        hint="Add the full code from the tag and tell us which documents you need.">
        <Link to="/catalog/industrial-instruments">Browse instruments →</Link>
      </QuickRFQ>}
    {language === 'en' && post.slug === '4v310-08-vs-4v310-10-solenoid-valve' &&
      <QuickRFQ placement="4v310_guide" heading="Get pricing for a 4V310-08 or 4V310-10 valve"
        hint="Enter the code from your valve. Include coil voltage, port size and quantity if known.">
        <Link to="/catalog/solenoid-valves">Browse solenoid valves →</Link>
      </QuickRFQ>}
    {post.sections.map((section) => <section className="blog-section" key={section.heading}><h2>{section.heading}</h2>{(section.paragraphs || []).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}{section.list && <ul>{section.list.map((item) => <li key={item}>{item}</li>)}</ul>}</section>)}{language==='en' && post.slug==='solenoid-valve-coil-replacement-match-the-label' && <p>Working on an <Link to="/asco-551-series" style={{textDecoration:'underline'}}>ASCO 551 series valve</Link>? Include the valve code and a coil label photo. Specify whether you need the complete valve or only the coil.</p>}{post.example && <SampleRequest text={post.example} />}<section className="blog-faq"><h2>Questions this note usually raises</h2>{post.faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</section><section className="blog-related"><h2>Where to go next</h2><div className="blog-related-links">{post.related.map((item) => <Link className="button secondary" key={item.href} to={item.href}>{item.label} <ArrowUpRight size={15} /></Link>)}</div></section></article>{others.length > 0 && <section className="blog-more"><h2>Other notes</h2><div className="blog-list">{others.map((item) => <article className="blog-card" key={item.slug}><div className="blog-card-meta"><span>{item.kicker}</span><time dateTime={item.date}>{item.date}</time></div><h3><Link to={postHref(item)}>{item.title}</Link></h3><p>{item.description}</p></article>)}</div></section>}</main><StructuredFooter /></div>;
}

function App({ language, setLanguage }) {
  const location = useLocation();
  const routePath = splitLang(location.pathname).path;
  // The language dictionary is a separate chunk; bump a counter once it arrives so the
  // rewritten text and the render both pick up the full vocabulary.
  const [dictionaryVersion, setDictionaryVersion] = useState(0);
  useEffect(() => {
    if (language === 'en') return undefined;
    let alive = true;
    ensureDictionary(language).then(() => { if (alive) setDictionaryVersion((value) => value + 1); });
    return () => { alive = false; };
  }, [language]);
  // Catalogue pages need the full model list; content pages load it only once the visitor actually
  // walks into a product route, so they never pay for the 1.6 MB data file.
  const [catalogVersion, setCatalogVersion] = useState(0);
  useEffect(() => {
    if (isCatalogComplete() || !routeNeedsCatalog(routePath)) return undefined;
    let alive = true;
    hydrateCatalog().then(() => { if (alive) setCatalogVersion((value) => value + 1); });
    return () => { alive = false; };
  }, [routePath]);
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return undefined;
    const translate = () => {
      // Headings first: a <h1>/<h2> is often cut by <br /> + <em>, and translating those halves one by one
      // produced lines like "Less searching. more useful context.". The whole sentence is looked up and
      // then placed back on the original lines, exactly like the prerendered HTML does it.
      const translateHeading = (heading) => {
        const nodes = [];
        const inner = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
        let textNode;
        while ((textNode = inner.nextNode())) {
          if (textNode.nodeValue && textNode.nodeValue.trim()) nodes.push(textNode);
        }
        if (!nodes.length) return;
        nodes.forEach((n) => headingTextNodes.add(n));
        // The English source is re-read whenever the heading no longer holds our own output, so a React
        // re-render or a language switch starts again from the English text instead of a stale source.
        // A <br /> leaves no whitespace between the two text nodes, so the parts are joined with a space to
        // recover the sentence that the table stores.
        const currentText = nodes.map((n) => n.nodeValue.trim()).filter(Boolean).join(' ');
        if (!currentText) return;
        const firstCache = originalTextNodes.get(nodes[0]);
        if (!(firstCache && firstCache.out === nodes[0].nodeValue)) headingSource.set(heading, currentText);
        const source = headingSource.get(heading) || currentText;
        if (!hasStaticText(language, source)) return;
        const translated = translateStaticText(language, source);
        const firstRaw = originalTextNodes.get(nodes[0]);
        const headLength = (firstRaw && firstRaw.raw ? firstRaw.raw : nodes[0].nodeValue).trim().length;
        const ratio = nodes.length > 1 && headLength < source.length ? headLength / source.length : 0.5;
        const [first, second] = splitHeading(translated, ratio);
        // A two-line heading needs both lines; if the split cannot fill them the heading keeps its English
        // text instead of showing one translated line above one English line.
        if (nodes.length > 1 && !(first && second)) return;
        const written = nodes.length > 1 ? [first, second] : [translated.replace(/\|\|/g, ' ').trim(), ''];
        nodes.forEach((target, index) => {
          const current = target.nodeValue;
          const cached = originalTextNodes.get(target);
          const raw = cached && cached.out === current ? cached.raw : current;
          const body = written[index] ?? '';
          const lead = raw.match(/^\s*/)[0];
          const trail = raw.match(/\s*$/)[0];
          const next = body ? `${lead}${body}${trail}` : raw;
          originalTextNodes.set(target, { raw, out: next });
          if (next !== current) target.nodeValue = next;
        });
      };
      root.querySelectorAll('h1,h2,h3,h4').forEach((heading) => {
        translateHeading(heading);
      });
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent || ['SCRIPT','STYLE','INPUT','TEXTAREA'].includes(parent.tagName)) continue;
        if (headingTextNodes.has(node)) continue;
        const current = node.nodeValue;
        if (!current || !current.trim()) continue;
        // Cache entry = { raw, out }: raw is the English source, out is what we last wrote. A node still
        // holding `out` keeps its source even after the dictionary grows, so an early low-coverage pass can
        // be upgraded to a full phrase translation instead of being mistaken for original text.
        const cached = originalTextNodes.get(node);
        const raw = cached && cached.out === current ? cached.raw : current;
        const translated = translateStaticText(language, raw.trim());
        const next = translated === raw.trim() ? raw : raw.replace(raw.trim(), translated);
        originalTextNodes.set(node, { raw, out: next });
        // Write back even when the target text equals the source, so switching back to English restores it.
        if (next !== current) node.nodeValue = next;
      }
      root.querySelectorAll('[aria-label],[placeholder],[title]').forEach((element) => {
        for (const attribute of ['aria-label','placeholder','title']) {
          if (!element.hasAttribute(attribute)) continue;
          const raw = originalAttributes.get(element)?.[attribute] ?? element.getAttribute(attribute);
          const attrs = originalAttributes.get(element) || {};
          attrs[attribute] = raw;
          originalAttributes.set(element, attrs);
          element.setAttribute(attribute, translateStaticText(language, raw));
        }
      });
    };
    // Late-mounted sections, lazy images and React re-renders keep producing fresh English nodes, so the
    // rewrite has to keep running rather than fire once. The mutation observer makes it self-healing:
    // any new or reset node is translated on the next frame, and the writes we make ourselves converge
    // because unchanged text is never rewritten.
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; translate(); });
    };
    translate();
    const observer = new MutationObserver(schedule);
    observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'placeholder', 'title'] });
    const heartbeat = setInterval(schedule, 1500);
    return () => { observer.disconnect(); clearInterval(heartbeat); if (frame) cancelAnimationFrame(frame); };
  }, [language, routePath, location.search, dictionaryVersion, catalogVersion]);
  const navigate = useNavigate();
  // Old query-string product URLs (?model= / ?k=) become real paths so every product keeps one canonical URL.
  useEffect(() => {
    if (routePath !== '/products/detail') return;
    const params = new URLSearchParams(location.search);
    const model = params.get('model') || '';
    const key = params.get('k') || '';
    if (!model && !key) return;
    navigate(withLang(language, model ? `/products/detail/${encodeURIComponent(slugifyModel(model))}` : `/products/item/${encodeURIComponent(key)}`), { replace: true });
  }, [routePath, location.search, language]);
  useEffect(() => {
    initAnalytics();
    const onClick = event => {
      const anchor = event.target.closest('a');
      if (anchor?.hostname === 'wa.me') trackEvent('whatsapp_click');
      if (anchor?.protocol === 'mailto:') trackEvent('email_click');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  useEffect(() => {
    applyRouteMeta(location.pathname, location.search);
  }, [routePath, location.search, language, catalogVersion]);
  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [routePath, location.search]);
  const [activeFamily, setActiveFamily] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const t = COPY[language] || COPY.en;
  const currentLanguage = LANGUAGES.find(([code]) => code === language) || LANGUAGES[0];
  const heroSlides = [
    {
      kicker: '01 / COMPONENT SOURCING',
      title: 'Hydraulic & pneumatic',
      highlight: 'components, organized.',
      copy: 'A clear product route for pumps, valves, cylinders and air-control components.',
      spec: '7+ PRODUCT FAMILIES / MODEL MATCHING / GLOBAL INQUIRY',
      main: ['Hydraulic Pumps', '/assets/images/K5V80-main.jpg'],
      cards: [['Hydraulic Valves', '/assets/images/category-hydraulic-valve-representative.webp'], ['Pneumatic Valves', '/assets/images/category-pneumatic-valve-representative.webp']],
      scene: '/assets/images/original-banner-power.webp'
    },
    {
      kicker: '02 / CUSTOM SOURCING',
      title: 'Built around',
      highlight: 'your application.',
      copy: 'Start with a model, drawing, nameplate photo or operating condition and build the right inquiry.',
      spec: 'OEM / AFTERMARKET / APPLICATION MATCHING',
      main: ['Hydraulic Valves', '/assets/images/category-hydraulic-valve-representative.webp'],
      cards: [['Hydraulic Pumps', '/assets/images/A11VO130-main.jpg'], ['Cylinders & Actuators', '/assets/images/category-cylinder-representative.webp']],
      scene: '/assets/images/original-banner-solutions.webp'
    },
    {
      kicker: '03 / QUALITY & RELIABILITY',
      title: 'Source with',
      highlight: 'more clarity.',
      copy: 'Browse the range, identify the exact product family and keep the quotation conversation focused.',
      spec: 'CLEAR CATALOG / VERIFIED VISUALS / DIRECT INQUIRY',
      main: ['Pneumatic Cylinders', '/assets/images/category-cylinder-representative.webp'],
       cards: [['Pneumatic Valves', '/assets/images/category-pneumatic-valve-representative.webp'], ['Solenoid Valves', '/assets/images/category-hydraulic-valve-representative.webp']],
      scene: '/assets/images/original-banner-quality.webp'
    }
  ];
  const heroSlideData = heroSlides[0];
  const localizedHero = { ...heroSlideData, kicker: heroSlideData.kicker, title: t.heroTitle, highlight: t.heroHighlight, copy: t.heroCopy, spec: t.heroSpec };
  const heroFamilyMap = {
    'Hydraulic Pumps': 'Pumps',
    'Hydraulic Valves': 'Valves',
     'Solenoid Valves': 'Solenoid Valves',
    'Pneumatic Valves': 'Pneumatic Valves',
    'Pneumatic Cylinders': 'Cylinders',
    'Control Valves': 'Valves',
    'Air Preparation': 'Pneumatic Valves',
    'Air Actuation': 'Cylinders',
    'All': 'All',
     'Pumps': 'Pumps',
     'Valves': 'Valves',
    'Cylinders': 'Cylinders',
    'Turbocharger': 'Turbocharger',
    'Kawasaki': 'Kawasaki',
    'EATON': 'EATON',
    'Others': 'Others'
  };
  const goToFamily = (label) => {
    const family = heroFamilyMap[label] || label;
    setQuery('');
    setActiveFamily(family);
    navigate(`/products?family=${encodeURIComponent(family)}`);
  };
  const filtered = useMemo(() => productsWithImages.filter((item) => (activeFamily === 'All' || item.family === activeFamily) && `${item.model} ${item.name} ${item.fit} ${item.brand || ""}`.toLowerCase().includes(query.toLowerCase())).sort(ascoFirst), [activeFamily, query, productsWithImages.length]);
  const displayProducts = useMemo(() => filtered.map((item, index) => ({ imageKey: `${item.family}|${item.productId || item.model}|${index}`, items: [item], primary: item, models: [item], modelCount: 1 })), [filtered]);
  const visibleProducts = useMemo(() => showAllProducts ? displayProducts : displayProducts.slice(0, 8), [displayProducts, showAllProducts]);
  const openGeneral = () => setSelected({ model: '', name: 'General sourcing request' });
  const openProductDetail = (item) => navigate(detailHref(item));
  const openProductGroup = (group) => openProductDetail(group.primary);
  const productSlugs = useMemo(catalogSlugs, [catalogVersion]);
  if (routePath.startsWith('/products/detail/') || routePath.startsWith('/products/item/')) {
    const slug = productSlugFromPath(routePath);
    if (!slug) return <NotFoundPage language={language} setLanguage={setLanguage} t={t} />;
    // While the catalogue is still arriving an unknown slug is not a 404 yet.
    if (!productSlugs.has(slug) && !isCatalogComplete()) return <div className="standalone-page"><section className="standalone-hero"><h1>Loading the model…</h1></section></div>;
    if (!productSlugs.has(slug)) return <NotFoundPage language={language} setLanguage={setLanguage} t={t} />;
    return <ProductDetailPage language={language} setLanguage={setLanguage} t={t} />;
  }
  if (routePath === '/catalog/hydraulic-pump-parts' && language === 'en') return <div className="site-shell">
    <SiteHeader language={language} setLanguage={setLanguage} t={t} />
    <PumpParts />
    <StructuredFooter />
  </div>;
  const category = categoryAt(routePath);
  if (category && language === 'en') return <div className="site-shell">
    <SiteHeader language={language} setLanguage={setLanguage} t={t} />
    <CategoryGuide key={category.slug} group={category} phone={WHATSAPP} />
    <StructuredFooter />
  </div>;
  if (routePath === '/products/detail') return <ProductDetailPage language={language} setLanguage={setLanguage} t={t} />;
  if (routePath === '/products') return <ProductsPage language={language} setLanguage={setLanguage} t={t} />;
  if (routePath === '/blog') return <BlogIndexPage language={language} setLanguage={setLanguage} t={t} />;
  if (routePath.startsWith('/blog/')) {
    const post = postBySlug(routePath.slice('/blog/'.length));
    return post ? <BlogPostPage post={post} language={language} setLanguage={setLanguage} t={t} /> : <NotFoundPage language={language} setLanguage={setLanguage} t={t} />;
  }
  if (routePath === '/quote') return <QuotePage language={language} setLanguage={setLanguage} t={t} />;
  if (['/about','/solutions','/discover','/industries','/cases','/certifications','/contact'].includes(routePath)) return <StructuredPage type={routePath.slice(1)} language={language} setLanguage={setLanguage} t={t} />;
  if (routePath === '/privacy' || routePath === '/terms') return <LegalPage type={routePath.slice(1)} language={language} setLanguage={setLanguage} t={t} />;
  if (routePath !== '/' && !isKnownRoute(routePath)) return <NotFoundPage language={language} setLanguage={setLanguage} t={t} />;
  return <div className="site-shell">
     <SiteHeader language={language} setLanguage={setLanguage} t={t} />
     <main id="top">
      <section className="hero full-banner-hero" data-component="hero-section"><div className="full-banner"><div className="full-banner-bg"><img src={heroSlideData.scene} alt="Industrial supply environment" width="1280" height="853" fetchpriority="high" /></div><div className="full-banner-copy">{language === 'en' && <div style={{fontSize:'12px',letterSpacing:'.13em',fontWeight:700,color:'#ffb46c',marginBottom:'14px'}}>INDUSTRIAL PROCUREMENT</div>}<h1 style={language === 'en' ? {fontSize:'clamp(32px, 3.35vw, 54px)',lineHeight:1.04,letterSpacing:'-.035em'} : undefined}>{localizedHero.title}<br /><em>{localizedHero.highlight}</em></h1><p>{localizedHero.copy}</p>{language === 'en' ? <ModelLookup /> : <div className="full-banner-spec">{localizedHero.spec}</div>}<div className="hero-actions">{language === 'en' ? <><Link className="button primary" to="/quote">Send a parts list <ArrowUpRight size={17} /></Link><a className="button secondary" href="/asco-solenoid-valves">ASCO valves <ArrowUpRight size={17} /></a></> : <><Link className="button primary" to="/products">{t.explore} <ArrowUpRight size={17} /></Link><Link className="button secondary" to="/quote">{t.quote} <MessageCircle size={17} /></Link></>}</div></div><div className="full-banner-products video-banner-product"><div className="hero-video-frame"><video className="hero-product-video" src="/assets/videos/industrial-components-global-supplier.mp4" autoPlay muted loop playsInline preload="metadata" width="1280" height="853" poster={heroSlideData.scene} aria-label="Industrial hydraulic and pneumatic components video" /><div className="hero-video-overlay"><span className="video-live-dot"></span><span>WATCH PRODUCT VIDEO</span></div></div></div></div></section>
              <div className="signal-bar"><span>{t.systems}</span><button type="button" onClick={() => goToFamily('Hydraulic Pumps')}>HYDRAULIC PUMPS</button><i>✦</i><button type="button" onClick={() => goToFamily('Control Valves')}>CONTROL VALVES</button><i>✦</i><button type="button" onClick={() => goToFamily('Cylinders')}>CYLINDERS &amp; ACTUATORS</button><span className="signal-inquiries">{t.global}</span></div>
       <div className="legacy-home-catalog"><section id="catalog" className="section catalog" data-component="product-catalog"><div className="section-heading product-showcase-heading"><div className="section-title-wrap"><div className="product-heading-mark"><Boxes size={28} strokeWidth={1.8} /></div><div className="eyebrow"><span></span> B2B PRODUCT SOLUTIONS</div><h2>Hydraulic &amp; pneumatic<br /><em>components.</em></h2></div><p>{t.intro}</p></div><div className="catalog-toolbar"><label className="search-box"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search} /></label><div className="family-filters">{families.map((family) => <button type="button" key={family} className={activeFamily === family ? 'filter active' : 'filter'} onClick={() => goToFamily(family)} aria-pressed={activeFamily === family}>{family}</button>)}</div></div>{displayProducts.length ? <><div className="product-grid">{visibleProducts.map((group, index) => { const item = group.primary; return <article className="product-card" key={group.imageKey} onClick={() => openProductGroup(group)} role="button" tabIndex="0" onKeyDown={(event) => event.key === 'Enter' && openProductGroup(group)}><div className="product-media"><img src={cardImage(item.image)} alt={`${item.model} ${item.name}`} width="424" height="424" loading={index > 2 ? 'lazy' : 'eager'} onError={(event) => { event.currentTarget.src = '/assets/images/placeholder.svg'; }} />{item.imageType === 'representative' && <span className="image-badge">REPRESENTATIVE VISUAL</span>}<span className="card-index">0{index + 1}</span>{group.modelCount > 1 && <span className="model-count">{group.modelCount} MODELS</span>}</div><div className="product-content"><div className="product-family">{item.family}</div><h3>{group.modelCount > 1 ? `${modelLabel(item)} + ${group.modelCount - 1} more` : modelLabel(item)}</h3><p>{item.name}<br /><span>{item.fit}</span></p>{!isAscoValve(item) && (item.price || item.moq) && <div className="product-commercial"><small>{item.price || 'Price on request'}</small><small>{item.moq || 'MOQ on request'}</small></div>}<small className="source-title">{group.modelCount > 1 ? 'Click to view all models using this image' : `Source listing: ${item.sourceTitle}`}</small><div className="product-actions"><button className="text-action" onClick={(event) => { event.stopPropagation(); openProductGroup(group); }}>{group.modelCount > 1 ? 'View models' : 'Open inquiry'} <ArrowUpRight size={15} /></button>{item.sourceUrl && <a className="source-link" href={item.sourceUrl} target="_blank" rel="noreferrer">View source <ArrowUpRight size={14} /></a>}</div></div></article>; })}</div>{!showAllProducts && displayProducts.length > 8 && <button type="button" className="view-more-button" onClick={() => setShowAllProducts(true)}>View More</button>}</> : <div className="empty-state"><Search size={28} /><h3>No exact match.</h3><p>Send us the model, nameplate or application and our team can check the right route.</p><button className="button primary" onClick={openGeneral}>Send a requirement <ArrowUpRight size={16} /></button></div>}</section>
      
              </div>
       {language === 'en' && <BuyerLinks />}
       <HomeCatalogSections t={t} language={language} />
       <section className="factory-showcase" data-component="factory-showcase"><div className="factory-showcase-main"><div className="factory-showcase-copy"><div className="eyebrow amber"><span></span> INSIDE OUR SUPPLY WORKFLOW</div><h2>From product data<br /><em>to the right component.</em></h2><p>We organize hydraulic and pneumatic parts around the model, application and quantity you need — with direct inquiry support from product search to quotation.</p><div className="factory-showcase-actions"><button className="button primary" onClick={openGeneral}>Start an inquiry <ArrowUpRight size={16} /></button><Link className="button outline-light" to="/products">Browse the catalog <ArrowUpRight size={16} /></Link></div></div><div className="factory-video-card"><video src="/assets/videos/production-line.mp4" autoPlay muted loop playsInline preload="metadata" width="1312" height="876" poster="/assets/images/inspection-workflow-v1.webp" aria-label="SUNSHINE PARTS production line video" /><div className="factory-video-label"><span className="video-live-dot"></span><span>PRODUCTION LINE · LIVE VIEW</span></div></div></div><div className="factory-metrics"><div><b>MODEL</b><span>DIRECT MATCHING</span></div><div><b>SPARES</b><span>REPLACEMENT SUPPORT</span></div><div><b>GLOBAL</b><span>INQUIRY ROUTE</span></div><div><b>LOCAL</b><span>PRODUCT IMAGES</span></div><div><b>DIRECT</b><span>SUPPLIER CONTACT</span></div></div></section>
       <section id="capability" className="capability" data-component="capability-section"><div className="capability-image"><img src="/assets/images/inspection-workflow-v1.webp" alt="Industrial component inspection and packing scene" width="1312" height="876" loading="lazy" /><div className="image-label">SP / 02 · SUPPLY DESK</div></div><div className="capability-copy"><div className="eyebrow amber"><span></span> {t.capability}</div><h2>{t.capabilityTitle}</h2><p>{t.capabilityText}</p><div className="capability-list"><div><Crosshair size={20} /><span><b>Identify</b><small>Model, photo or application</small></span></div><div><Boxes size={20} /><span><b>Match</b><small>Family, fit and specification route</small></span></div><div><Globe2 size={20} /><span><b>Coordinate</b><small>Quotation and export conversation</small></span></div></div><button className="button light" onClick={openGeneral}>{t.quote} <ArrowUpRight size={16} /></button></div></section>
      <section id="about" className="section about" data-component="about-section"><div><div className="eyebrow"><span></span> SUNSHINE PARTS</div><h2>Industrial parts for<br /><em>repeat orders.</em></h2></div><div className="about-copy"><p>Sunshinepower (Wuxi) Co., Ltd. sources valves, hydraulics and automation parts for plant maintenance, project purchasing and distributor replenishment. Share your approved brands and delivery schedule with your RFQ.</p><p className="mono">PUMPS / VALVES / CYLINDERS</p><a href="#inquiry" className="text-action" onClick={(event) => { event.preventDefault(); openGeneral(); }}>{t.start} <ArrowUpRight size={15} /></a></div></section>
      <section id="inquiry" className="inquiry-band" data-component="inquiry-section"><div><div className="eyebrow amber"><span></span> {t.ready}</div><h2>{t.inquiryTitle}</h2><p>{t.inquiryText}</p></div><div className="inquiry-actions"><button className="button primary" onClick={openGeneral}>{t.open} <ArrowUpRight size={17} /></button><a className="button whatsapp" href={`https://wa.me/${WHATSAPP}?text=Hello%20SUNSHINE%20PARTS%2C%20I%20would%20like%20a%20quotation.`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> {t.whatsapp}</a></div></section>
    </main>
    <footer className="site-footer"><div className="footer-brand"><img className="footer-logo" src="/assets/images/sunshine-parts-mark.webp" width="128" height="92" alt="SUNSHINE PARTS logo" /><span className="brand-wordmark"><em>SUNSHINE</em> PARTS</span><small>Sunshinepower (Wuxi) Co., Ltd.</small><small>Wuxi, Jiangsu, China</small></div><div><b>Product range</b><Link to="/products?family=Pumps">Hydraulic pumps</Link><Link to="/products?family=Valves">Hydraulic valves</Link><Link to="/products?family=Pneumatic%20Valves">Pneumatic valves</Link><Link to="/products?family=Cylinders">Cylinders &amp; actuators</Link></div><div><b>Contact</b><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">+86 133 8223 0654</a><Link to="/quote">Request a quotation</Link></div><div className="footer-note">Industrial components for global machinery.<div className="footer-links"><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms of use</Link></div></div></footer>

    {selected && <InquiryModal product={selected} copy={t} onClose={() => setSelected(null)} />}
  </div>;
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, path } = splitLang(location.pathname);
  const setLanguage = (next) => {
    if (!next || next === lang) return;
    const group = categoryAt(path);
    if (group) return navigate(withLang(next, '/products?family=' + encodeURIComponent(group.family)));
    if (path.startsWith('/blog/') && postBySlug(path.slice(6))?.englishOnly) return navigate(withLang(next, '/blog'));
    navigate(`${withLang(next, path)}${location.search}${location.hash}`);
  };
  // Keyed by language: switching language remounts the tree so no rewritten text survives.
  return <LangContext.Provider value={lang}><App key={lang} language={lang} setLanguage={setLanguage} /></LangContext.Provider>;
}

const rootElement = typeof document !== 'undefined' ? document.getElementById('root') : null;
if (rootElement) {
  const tree = <BrowserRouter><AppShell /></BrowserRouter>;
  // Prerendered pages arrive with markup already inside #root, so attach instead of replacing it.
  if (!rootElement.hasChildNodes()) createRoot(rootElement).render(tree);
  else {
    // Catalogue pages were prerendered from the full model list, so the data has to be in place
    // before React attaches or the family counts and product cards would not match.
    // Localized static HTML was translated after SSR, so the initial client tree
    // differs. Keep the HTML until its dictionary is ready, then mount that tree.
    const { lang } = splitLang(window.location.pathname);
    const start = () => {
      if (lang === DEFAULT_LANGUAGE) return hydrateRoot(rootElement, tree);
      const mount = () => createRoot(rootElement).render(tree);
      return ensureDictionary(lang).then(mount, mount);
    };
    if (routeNeedsCatalog(splitLang(window.location.pathname).path)) hydrateCatalog().then(start, start);
    else start();
  }
}

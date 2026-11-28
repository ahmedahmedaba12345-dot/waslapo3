// Code shared by all pages: language, header, footer and helpers
const lang = localStorage.getItem('lang') || 'ar';

const words = {
  ar: { home:'الرئيسية', places:'الأماكن القريبة', tow:'ونش إنقاذ', booking:'حجز صيانة', other:'English',
    hero:'عربيتك عطلت؟ هنوصلك لأقرب مساعدة', sub:'ورش تصليح ومحطات بنزين ومحلات قطع غيار وأوناش', ph:'ابحث عن اسم أو نوع المكان…', search:'بحث', gps:'حدد موقعي', nearest:'وصّلني لأقرب مكان', top:'الأعلى تقييمًا',
    all:'الكل', repair:'ورش تصليح', fuel:'محطات بنزين', parts:'قطع غيار', winch:'ونش إنقاذ', km:'كم', ratings:'تقييم', directions:'الاتجاهات', call:'اتصال', details:'التفاصيل', onMap:'على الخريطة', noResults:'مفيش نتائج',
    mapHint:'دوس على أي علامة في الخريطة', selected:'اخترت', gpsOk:'تم تحديد موقعك', gpsFail:'مقدرناش نحدد موقعك، بنستخدم موقع تجريبي', gpsFar:'موقعك بره الخريطة التجريبية، بنستخدم موقع تجريبي', demoSpot:'موقع تجريبي',
    reviewsTitle:'التقييمات والتعليقات', addReview:'أضف تقييمك', name:'الاسم', stars:'تقييمك', comment:'تعليقك', send:'نشر التقييم', book:'احجز صيانة', notFound:'المكان مش موجود',
    towTitle:'اطلب ونش إنقاذ', towSub:'حدد موقعك واختار أقرب ونش', phone:'رقم التليفون (11 رقم)', car:'نوع وموديل العربية', location:'موقعك الحالي', destination:'مكان التوصيل', truck:'الونش', choose:'اختيار', request:'إرسال الطلب',
    bookTitle:'احجز لحل مشكلة عربيتك', bookSub:'قولنا المشكلة واختار الميعاد المناسب', workshop:'الورشة', problem:'نوع المشكلة', notes:'اوصف المشكلة', date:'اليوم', time:'الوقت', confirm:'تأكيد الحجز',
    problems:['موتور','كهرباء','كاوتش','فرامل','تكييف','أخرى'], saved:'تم تسجيل طلبك. رقم الطلب: ', thanks:'شكرًا على تقييمك', error:'حصلت مشكلة، راجع البيانات وتأكد إن السيرفر شغال', slogan:'معاك على كل طريق', demo:'بيانات تجريبية' },
  en: { home:'Home', places:'Nearby places', tow:'Tow truck', booking:'Book a repair', other:'عربي',
    hero:'Stuck on the road? Find help near you', sub:'Repair workshops, fuel stations, spare parts shops and tow trucks', ph:'Search by name or type…', search:'Search', gps:'Use my location', nearest:'Take me to the nearest', top:'Top rated',
    all:'All', repair:'Workshops', fuel:'Fuel stations', parts:'Spare parts', winch:'Tow trucks', km:'km', ratings:'ratings', directions:'Directions', call:'Call', details:'Details', onMap:'Show on map', noResults:'No results',
    mapHint:'Click any pin on the map', selected:'Selected', gpsOk:'Location found', gpsFail:'Could not get your location, using a demo spot', gpsFar:'You are outside the demo map, using a demo spot', demoSpot:'Demo location',
    reviewsTitle:'Ratings and comments', addReview:'Add your review', name:'Name', stars:'Your rating', comment:'Your comment', send:'Post review', book:'Book a repair', notFound:'Place not found',
    towTitle:'Request a tow truck', towSub:'Set your location and choose the closest truck', phone:'Phone number (11 digits)', car:'Car make and model', location:'Current location', destination:'Drop-off destination', truck:'Tow truck', choose:'Choose', request:'Send request',
    bookTitle:'Book a repair', bookSub:'Tell us the problem and pick a time', workshop:'Workshop', problem:'Problem type', notes:'Describe the problem', date:'Date', time:'Time', confirm:'Confirm booking',
    problems:['Engine','Electrical','Tyres','Brakes','Air conditioning','Other'], saved:'Your request is saved. Number: ', thanks:'Thanks for your review', error:'Something went wrong. Check your data and the server', slogan:'Help on every road', demo:'Sample data' }
};

const t = (key) => words[lang][key];
const icons = { repair:'🔧', fuel:'⛽', parts:'⚙️', winch:'🚛' };

// Create an element safely (textContent protects us from injected HTML)
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function link(text, href, className) {
  const a = el('a', className, text);
  a.href = href;
  return a;
}

// Talk to the backend
async function api(url, data) {
  const options = data && { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(data) };
  const res = await fetch(url, options);
  if (!res.ok) throw new Error('Request failed');
  return res.json();
}

// Average rating of a place
const rating = (p) => p.reviews.length
  ? (p.reviews.reduce((sum, r) => sum + r.stars, 0) / p.reviews.length).toFixed(1) : '–';

const directionsUrl = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;

function placeCard(p, distance) {
  const card = el('div', 'card');
  card.append(el('h3', '', `${icons[p.type]} ${p.name[lang]}`), el('p', 'muted', t(p.type)));
  const line = el('p');
  line.append(el('span', 'rating', `★ ${rating(p)}`), ` (${p.reviews.length} ${t('ratings')})`);
  if (distance !== undefined) line.append(` • ${distance.toFixed(1)} ${t('km')}`);
  const phone = el('p', '', p.phone);
  phone.dir = 'ltr';
  const actions = el('div', 'actions');
  const dir = link(t('directions'), directionsUrl(p), 'btn primary');
  dir.target = '_blank'; dir.rel = 'noopener';
  actions.append(dir, link(t('call'), `tel:${p.phone}`, 'btn outline'), link(t('details'), `details.html?id=${p.id}`, 'btn dark'));
  card.append(line, phone, actions);
  return card;
}

// Send any form to the backend and show the result
function handleForm(form, url, successText) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = form.querySelector('.message');
    try {
      const result = await api(url, Object.fromEntries(new FormData(form)));
      message.textContent = successText(result);
      form.reset();
      form.dispatchEvent(new CustomEvent('saved', { detail: result }));
    } catch {
      message.textContent = t('error');
    }
  });
}

// Build header, footer and translate the page
function setupPage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((n) => n.textContent = t(n.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach((n) => n.placeholder = t(n.dataset.i18nPh));

  const logo = (file) => { const img = el('img'); img.src = `img/${file}`; img.alt = 'Waslaqo'; return img; };
  const home = link('', 'index.html'); home.append(logo('logo.png'));
  const nav = el('nav');
  [['home','index'], ['places','places'], ['tow','tow'], ['booking','booking']].forEach(([key, file]) =>
    nav.append(link(t(key), `${file}.html`, document.body.dataset.page === key ? 'active' : '')));
  const langButton = el('button', 'btn outline', t('other'));
  langButton.onclick = () => { localStorage.setItem('lang', lang === 'ar' ? 'en' : 'ar'); location.reload(); };
  document.getElementById('header').append(home, nav, langButton);
  document.getElementById('footer').append(logo('logo-white.png'), el('span', '', t('slogan')), el('small', '', t('demo')));
}
setupPage();

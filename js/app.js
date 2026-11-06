import { addDays, dateLabel, endTime, localDate, masters, shortDate, statusMeta, transitions, uid } from './data.js';
import { availableSlots, isSlotFree, store } from './store.js';

const app = document.querySelector('#app');
const toastRegion = document.querySelector('#toast-region');
const ui = {
  booking: { step: 1, masterId: null, serviceId: null, date: localDate(), time: null, client: '', phone: '', note: '' },
  receptionDate: localDate(), filters: { search: '', status: 'all', masterId: 'all' }, modal: null,
  masterDate: localDate(), masterViewId: store.get().activeMasterId || 'amir',
};

const route = () => location.hash.replace(/^#/, '') || '/';
const go = (path) => { if (route() === path) render(); else location.hash = path; };
const esc = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const masterRoleRank = (master) => master.role === 'Старший мастер' ? 0 : master.role === 'Младший мастер' ? 2 : 1;
const allMasters = () => [...(store.get().masters || masters)].sort((left, right) => masterRoleRank(left) - masterRoleRank(right));
const masterById = (id) => allMasters().find((item) => item.id === id);
const activeMaster = () => masterById(store.get().activeMasterId) || allMasters()[0];
const serviceById = (id) => store.get().services.find((item) => item.id === id);
const money = (value) => `${Number(value).toLocaleString('ru-RU')} сом`;
const servicePrice = (service) => `${service?.priceFrom ? 'от ' : ''}${money(service?.price || 0)}`;
const bookingPrice = (booking) => `${booking?.priceFromSnapshot ? 'от ' : ''}${money(booking?.priceSnapshot || 0)}`;
const CALENDAR_START = 8 * 60;
const CALENDAR_END = 20 * 60;
const CALENDAR_HOUR_HEIGHT = 64;
const timeToMinutes = (time) => { const [hours, mins] = time.split(':').map(Number); return hours * 60 + mins; };
const calendarTop = (time) => ((timeToMinutes(time) - CALENDAR_START) / 60) * CALENDAR_HOUR_HEIGHT;
const masterPhotos = {
  amir: './assets/chief-master.png',
  timur: './assets/masters/master-02.png',
  ruslan: './assets/masters/master-03.png',
  azamat: './assets/masters/master-04.png',
  daniyar: './assets/masters/master-05.png',
  emir: './assets/masters/master-06.png',
  arsen: './assets/masters/master-07.png',
  ilyos: './assets/masters/ilyos.png',
  firdavs: './assets/masters/firdavs.png',
  zikrullo: './assets/masters/Zikrullo.png',
  islombek: './assets/masters/junior.png',
};
const masterPhoto = (id) => masterById(id)?.photo || masterPhotos[id];
const masterDativeName = (master) => master.id === 'amir' ? 'Алишеру' : master.id === 'islombek' ? 'Исмоилу' : `мастеру ${master.name}`;
const badge = (status) => `<span class="badge ${statusMeta[status]?.tone || 'gray'}">${statusMeta[status]?.label || status}</span>`;
const toast = (message) => {
  const item = document.createElement('div'); item.className = 'toast'; item.textContent = message; toastRegion.append(item);
  setTimeout(() => item.remove(), 3000);
};
const optimizePhoto = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = reject;
  reader.onload = () => {
    const image = new Image();
    image.onerror = reject;
    image.onload = () => {
      const scale = Math.min(1, 900 / image.width, 1200 / image.height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/webp', .84));
    };
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
});

function publicNav() {
  return `<nav class="public-nav"><button class="brand" data-go="/" aria-label="Rijal — на главную"><img src="./assets/rijal-logo-2021.png" alt="Rijal Barber Shop"></button><div class="nav-actions"><button class="text-link" data-scroll="masters">Команда</button><button class="text-link" data-go="/login">Для сотрудников</button><button class="primary" data-go="/booking">Записаться</button></div></nav>`;
}

function landing() {
  const services = store.get().services.filter((item) => item.active && item.featured !== false);
  const regularMasters = allMasters().filter((master) => master.id !== 'islombek');
  const seniorMasters = regularMasters.filter((master) => master.role === 'Старший мастер');
  const otherMasters = regularMasters.filter((master) => master.role !== 'Старший мастер');
  const masterCard = (master) => `<button class="master-card ${master.role === 'Старший мастер' ? 'is-senior' : ''}" data-book-master="${master.id}" aria-label="Записаться к мастеру ${master.name}"><span class="master-portrait"><img src="${masterPhoto(master.id)}" alt="Портрет мастера ${master.name}" loading="lazy"></span><span class="master-name">${master.name}<i aria-hidden="true">↗</i></span><span class="master-details"><b>${master.role} · стаж ${master.experience}</b></span></button>`;
  return `<div class="public-shell">${publicNav()}
    <main>
      <section class="hero"><div><div class="eyebrow">Барбершоп №1 в городе Ош</div><h1>Твой стиль.<br>Твои правила.</h1><p>Мужские стрижки и борода без лишних слов. Выберите мастера и забронируйте удобное время онлайн.</p><div class="hero-actions"><button class="primary" data-go="/booking">Записаться онлайн</button><button class="secondary" data-scroll="services">Услуги и цены</button></div></div><div class="hero-visual" role="img" aria-label="Главный мастер Rijal в белом халате со скрещёнными руками"><div class="metal-line"></div></div></section>
      <section class="team-section" id="masters"><div class="section team-inner"><div class="section-heading"><div><div class="eyebrow">Команда Rijal</div><h2>Сильные мастера.<br>Чёткий результат.</h2></div><p class="team-note">Выберите мастера — свободное время покажем сразу.</p></div>${seniorMasters.length ? `<div class="master-tier"><div class="master-grid">${seniorMasters.map(masterCard).join('')}</div></div>` : ''}${otherMasters.length ? `<div class="master-tier"><div class="master-grid">${otherMasters.map(masterCard).join('')}</div></div>` : ''}<button class="junior-card" data-book-junior aria-label="Записаться к junior-мастеру ${masterById('islombek').name}"><span class="junior-photo"><img src="${masterPhoto('islombek')}" alt="Junior-мастер ${masterById('islombek').name}" loading="lazy"></span><span class="junior-copy"><span class="eyebrow">Junior barber · специальная цена</span><strong>${masterById('islombek').name}</strong><span class="junior-experience">Стаж · ${masterById('islombek').experience}</span><p>Новый мастер команды Rijal. ${masterById('islombek').description} Отличный выбор для свежей мужской стрижки.</p><span class="junior-price">Стрижка · 300 сом</span><span class="junior-link">Выбрать время <i aria-hidden="true">↗</i></span></span></button></div></section>
      <section class="section" id="services"><div class="section-heading"><div><div class="eyebrow">Прайс</div><h2>Услуги и цены</h2></div></div><div class="service-strip">${services.map((service, index) => `<button class="service-feature" data-book-service="${service.id}" aria-label="Выбрать услугу ${service.name}"><span class="service-photo" style="--service-x:${index % 2 ? '100%' : '0%'};--service-y:${Math.floor(index / 2) * 25}%" aria-hidden="true"></span><span class="service-info"><strong>${service.name}</strong><span class="service-meta">${service.duration} мин · ${servicePrice(service)} →</span></span></button>`).join('')}</div></section>
    </main></div>`;
}

function summary() {
  const b = ui.booking, master = masterById(b.masterId), service = serviceById(b.serviceId);
  return `<aside class="card summary"><h3>Детали записи</h3><div class="summary-row"><span>Мастер</span><b>${master?.name || 'Выберите'}</b></div><div class="summary-row"><span>Услуга</span><b>${service?.name || 'Выберите'}</b></div><div class="summary-row"><span>Дата</span><b>${b.time ? dateLabel(b.date) : 'Выберите'}</b></div><div class="summary-row"><span>Время</span><b>${b.time ? `${b.time}–${endTime(b.time, service.duration)}` : 'Выберите'}</b></div><div class="summary-row"><span>К оплате</span><b>${service ? servicePrice(service) : '—'}</b></div>${b.step < 4 ? `<button class="primary" data-book-next ${stepValid() ? '' : 'disabled'}>Дальше</button>` : ''}</aside>`;
}

function stepValid() {
  const b = ui.booking;
  if (b.step === 1) return Boolean(b.masterId);
  if (b.step === 2) return Boolean(b.serviceId);
  if (b.step === 3) return Boolean(b.time);
  return true;
}

function bookingStep() {
  const b = ui.booking, state = store.get();
  if (b.step === 1) return `<h2>Выберите мастера</h2><div class="choice-list">${allMasters().filter((m) => m.id !== 'islombek').map((m) => `<button class="choice ${b.masterId === m.id ? 'selected' : ''}" data-select-master="${m.id}"><span class="mini-avatar"><img src="${masterPhoto(m.id)}" alt=""></span><span class="choice-info"><strong>${m.name}</strong><small>${m.role} · стаж ${m.experience}</small><small>${m.description}</small></span><span>→</span></button>`).join('')}</div>`;
  if (b.step === 2) return `<h2>Выберите услугу</h2><div class="choice-list">${state.services.filter((s) => s.active && (!s.masterIds?.length || s.masterIds.includes(b.masterId))).map((s) => `<button class="choice ${b.serviceId === s.id ? 'selected' : ''}" data-select-service="${s.id}"><span class="choice-info"><strong>${s.name}</strong><small>${s.description} · ${s.duration} мин</small></span><span class="choice-price">${servicePrice(s)}</span></button>`).join('')}</div>`;
  if (b.step === 3) {
    const dates = Array.from({ length: 5 }, (_, index) => addDays(localDate(), index));
    const slots = b.masterId && b.serviceId ? availableSlots(b.masterId, b.serviceId, b.date) : [];
    return `<h2>Выберите время</h2><div class="date-row">${dates.map((date) => `<button class="date-chip ${b.date === date ? 'selected' : ''}" data-select-date="${date}">${new Date(`${date}T12:00`).getDate()}<small>${new Intl.DateTimeFormat('ru-RU',{weekday:'short'}).format(new Date(`${date}T12:00`))}</small></button>`).join('')}</div><h3>${dateLabel(b.date, { weekday: 'long' })}</h3>${slots.length ? `<div class="slots">${slots.slice(0, 24).map((time) => `<button class="slot ${b.time === time ? 'selected' : ''}" data-select-time="${time}">${time}</button>`).join('')}</div>` : `<div class="empty">На этот день всё занято.<br>Выберите другую дату или мастера.</div>`}`;
  }
  return `<h2>Оставьте контакты</h2><p class="section-copy">Ресепшн позвонит и подтвердит выбранное время.</p><form id="booking-form" novalidate><div class="field"><label for="client">Имя <small>(необязательно)</small></label><input id="client" name="client" maxlength="80" value="${esc(b.client)}" autocomplete="name" placeholder="Например, Айбек"><span class="field-error" data-error="client"></span></div><div class="field"><label for="phone">Телефон</label><input id="phone" name="phone" value="${esc(b.phone)}" autocomplete="tel" inputmode="tel" placeholder="+996 555 123 456"><span class="field-error" data-error="phone"></span></div><div class="field"><label for="note">Пожелания <small>(необязательно)</small></label><textarea id="note" name="note" maxlength="500" placeholder="Например: хочу короткий фейд">${esc(b.note)}</textarea></div><button class="primary" type="submit" style="width:100%;margin-top:20px">Забронировать время</button></form>`;
}

function booking() {
  const selectedMaster = masterById(ui.booking.masterId);
  const mobileAction = ui.booking.step < 4
    ? `<button class="primary mobile-booking-action" data-book-next ${stepValid() ? '' : 'disabled'}>Дальше</button>`
    : `<button class="primary mobile-booking-action" type="submit" form="booking-form">Забронировать</button>`;
  return `<div class="public-shell">${publicNav()}<main class="booking-wrap"><button class="back-link" data-book-back>← ${ui.booking.step === 1 ? 'На главную' : 'Назад'}</button><header class="booking-head ${selectedMaster ? 'has-master' : ''}"><div class="booking-title"><div class="eyebrow">Rijal · Ош</div><h1>${selectedMaster ? `Запись к <span>${masterDativeName(selectedMaster)}</span>` : 'К кому запишемся?'}</h1>${selectedMaster ? `<p>${selectedMaster.role} · стаж ${selectedMaster.experience}</p>` : ''}</div>${selectedMaster ? `<div class="booking-master-photo"><img src="${masterPhoto(selectedMaster.id)}" alt="Мастер ${selectedMaster.name}"><small>Ваш мастер</small></div>` : ''}<div class="stepper">${['Мастер','Услуга','Время','Контакты'].map((label, i) => `<div class="step ${ui.booking.step === i + 1 ? 'active' : ui.booking.step > i + 1 ? 'done' : ''}" data-short="${i + 1}. ${label}">${i + 1}. ${label}</div>`).join('')}</div></header><div class="booking-panel"><section class="card">${bookingStep()}</section>${summary()}</div>${mobileAction}</main></div>`;
}

function success() {
  return `<div class="public-shell">${publicNav()}<main class="success"><div class="success-box"><div class="success-icon">✓</div><div class="eyebrow">Время за вами</div><h1>Заявка отправлена, ${esc(ui.booking.client || 'ждём вас')}</h1><p>Ресепшн скоро позвонит и подтвердит визит. До звонка выбранное время зарезервировано.</p><button class="primary" data-go="/">На главную</button></div></main></div>`;
}

function login() {
  return `<div class="public-shell">${publicNav()}<main class="login-shell"><form class="card login-card" id="staff-login-form"><div class="eyebrow">Вход для сотрудников</div><h1>Войти в Rijal</h1><p>Введите логин и четырёхзначный код.</p><div class="field"><label>Логин</label><input name="login" required autocomplete="username" autocapitalize="none" placeholder="Ваш логин"></div><div class="field"><label>Код</label><input name="pin" type="password" required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="current-password" placeholder="••••"></div><p class="field-error" data-login-error></p><button class="primary" type="submit">Войти</button></form></main></div>`;
}

const staffRoutes = [
  ['/reception', 'Записи'], ['/reception/requests', 'Заявки'], ['/reception/schedule', 'Мастера'], ['/reception/services', 'Услуги']
];
function staffLayout(content, title, subtitle, role = 'reception') {
  const isMaster = role === 'master';
  const nav = isMaster ? [['/master','Записи'],['/master/report','Отчёт'],['/master/schedule','Мой график']] : staffRoutes;
  return `<div class="staff-shell"><button class="nav-scrim" data-close-nav aria-label="Закрыть меню"></button><aside class="sidebar"><div class="sidebar-head"><button class="brand" data-go="/" aria-label="Rijal — на главную"><img src="./assets/rijal-logo-2021.png" alt="Rijal Barber Shop"><small>${isMaster ? 'кабинет мастера' : 'ресепшн'}</small></button><button class="sidebar-close" data-close-nav aria-label="Закрыть меню">×</button></div><nav class="side-nav">${nav.map(([path,label]) => `<button class="${route() === path ? 'active' : ''}" data-go="${path}">${label}</button>`).join('')}</nav><div class="sidebar-footer"><button class="secondary" data-logout>Выйти</button></div></aside><main class="staff-main"><header class="staff-top"><div class="staff-title"><button class="staff-menu-button" data-mobile-nav aria-label="Открыть меню">☰</button><div><h1>${title}</h1>${subtitle ? `<p>${subtitle}</p>` : ''}</div></div>${isMaster ? masterControls() : receptionControls()}</header>${content}</main></div>${renderModal()}`;
}
function receptionControls() {
  const pending = store.get().bookings.filter((b) => b.status === 'pending').length;
  return `<div class="staff-actions"><button class="secondary" data-date-shift="-1">←</button><button class="secondary" data-date-today>Сегодня</button><button class="secondary" data-date-shift="1">→</button><button class="primary" data-new-booking>+ Новая запись</button><button class="secondary" data-go="/reception/requests">Заявки · ${pending}</button></div>`;
}
function masterControls() {
  return `<div class="staff-actions"><button class="secondary" data-master-date-shift="-1">←</button><button class="secondary" data-master-today>Сегодня</button><button class="secondary" data-master-date-shift="1">→</button></div>`;
}

function receptionCalendar() {
  const state = store.get(), dayBookings = state.bookings.filter((b) => b.date === ui.receptionDate && !['cancelled','no_show'].includes(b.status));
  const today = localDate(), now = new Date(), nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNow = ui.receptionDate === today && nowMinutes >= CALENDAR_START && nowMinutes <= CALENDAR_END;
  const nowTop = ((nowMinutes - CALENDAR_START) / 60) * CALENDAR_HOUR_HEIGHT;
  const hours = Array.from({ length: ((CALENDAR_END - CALENDAR_START) / 60) + 1 }, (_, index) => CALENDAR_START + index * 60);
  const timeAxis = `<div class="calendar-time-column"><div class="calendar-corner">Время</div><div class="time-track">${hours.map((value) => `<span style="top:${((value - CALENDAR_START) / 60) * CALENDAR_HOUR_HEIGHT}px">${String(Math.floor(value / 60)).padStart(2,'0')}:00</span>`).join('')}${showNow ? `<b class="now-time" style="top:${nowTop}px">${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}</b>` : ''}</div></div>`;
  const weekday = new Date(`${ui.receptionDate}T12:00:00`).getDay();
  const columns = allMasters().map((m) => {
    const schedule = state.schedules[m.id], isOff = weekday === Number(schedule.offDay);
    const items = dayBookings.filter((b) => b.masterId === m.id).sort((a,b) => a.time.localeCompare(b.time));
    const breakTop = calendarTop(schedule.breakStart), breakHeight = Math.max(0, calendarTop(schedule.breakEnd) - breakTop);
    const bookings = items.map((b) => {
      const top = calendarTop(b.time), height = Math.max(36, calendarTop(b.end) - top);
      return `<button class="booking-block status-${b.status}" style="top:${top}px;height:${height}px" data-booking-detail="${b.id}" data-booking-id="${b.id}" aria-label="${esc(b.client)}, ${b.time}. Перетащите для переноса"><strong>${b.time} · ${esc(b.client)}</strong><small>${esc(b.serviceSnapshot)} · ${statusMeta[b.status].label}</small></button>`;
    }).join('');
    return `<div class="calendar-col"><div class="calendar-head"><strong>${m.name}</strong></div><div class="day-track ${isOff ? 'is-off' : ''}" data-calendar-track data-master-id="${m.id}" data-date="${ui.receptionDate}" data-work-start="${schedule.start}" data-work-end="${schedule.end}" data-break-start="${schedule.breakStart}" data-break-end="${schedule.breakEnd}" aria-label="Расписание мастера ${m.name}">${isOff ? '<div class="off-day-label">Выходной</div>' : `<div class="break-block" style="top:${breakTop}px;height:${breakHeight}px"><span>Перерыв</span></div>`}${showNow ? `<div class="now-line" style="top:${nowTop}px"></div>` : ''}${bookings}</div></div>`;
  }).join('');
  const masterCount=allMasters().length;
  return staffLayout(`<section class="staff-card calendar-card"><div class="table-wrap calendar-scroll"><div class="calendar" style="grid-template-columns:70px repeat(${masterCount},minmax(132px,1fr));min-width:${70+masterCount*132}px">${timeAxis}${columns}</div></div></section>`, `Записи · ${shortDate(ui.receptionDate)}`, '');
}

function requestsPage() {
  const f = ui.filters;
  const rows = store.get().bookings.filter((b) => {
    const haystack = `${b.client} ${b.phone}`.toLowerCase();
    return (f.status === 'all' || b.status === f.status) && (f.masterId === 'all' || b.masterId === f.masterId) && haystack.includes(f.search.toLowerCase());
  }).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  return staffLayout(`<section class="staff-card"><div class="toolbar"><input type="search" placeholder="Имя или телефон" value="${esc(f.search)}" data-filter-search><select data-filter-status><option value="all">Все статусы</option>${Object.entries(statusMeta).map(([value,meta])=>`<option value="${value}" ${f.status===value?'selected':''}>${meta.label}</option>`).join('')}</select><select data-filter-master><option value="all">Все мастера</option>${allMasters().map(m=>`<option value="${m.id}" ${f.masterId===m.id?'selected':''}>${m.name}</option>`).join('')}</select></div>${rows.length ? `<div class="table-wrap"><table><thead><tr><th>Клиент</th><th>Дата и время</th><th>Мастер</th><th>Услуга</th><th>Статус</th></tr></thead><tbody>${rows.map(b=>`<tr class="clickable" data-booking-detail="${b.id}"><td><b>${esc(b.client)}</b><br><small>${esc(b.phone)}</small></td><td>${shortDate(b.date)} · ${b.time}</td><td>${masterById(b.masterId).name}</td><td>${esc(b.serviceSnapshot)}</td><td>${badge(b.status)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><h3>Заявок пока нет</h3><p>Новая заявка появится здесь после онлайн-записи или создания на ресепшн.</p><button class="primary" data-new-booking>+ Новая запись</button></div>`}</section>`, 'Заявки', 'Поиск, подтверждение, перенос и статусы клиентов');
}

function schedulePage() {
  const state = store.get();
  return staffLayout(`<details class="master-editor admin-access"><summary><span><strong>Доступ администратора</strong><small>Логин и четырёхзначный код</small></span><span class="master-editor-toggle">Изменить</span></summary><form class="edit-card" id="admin-auth-form"><div class="inline-fields"><div class="field"><label>Логин администратора</label><input name="login" value="${esc(state.adminAuth.login)}" required autocomplete="off"></div><div class="field"><label>Код</label><input name="pin" value="${esc(state.adminAuth.pin)}" required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off"></div></div><p class="field-error" data-auth-error></p><button class="primary" type="submit">Сохранить доступ</button></form></details><div class="schedule-grid">${allMasters().map(m => {
    const s=state.schedules[m.id];
    return `<details class="master-editor"><summary><span class="master-editor-head"><img src="${masterPhoto(m.id)}" alt="${esc(m.name)}"><span><strong>${esc(m.name)}</strong><small>${esc(m.role)}</small></span></span><span class="master-editor-toggle">Изменить</span></summary><form class="edit-card master-form" data-master-id="${m.id}"><div class="inline-fields auth-fields"><div class="field"><label>Логин мастера</label><input name="login" value="${esc(m.login)}" required autocomplete="off"></div><div class="field"><label>Код</label><input name="pin" value="${esc(m.pin)}" required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off"></div></div><div class="field"><label>Фотография</label><input name="photo" type="file" accept="image/png,image/jpeg,image/webp"><small>Новое фото автоматически уменьшится и сохранится в макете.</small></div><div class="inline-fields"><div class="field"><label>Имя</label><input name="name" value="${esc(m.name)}" maxlength="80" required></div><div class="field"><label>Должность</label><select name="role"><option value="Старший мастер" ${m.role==='Старший мастер'?'selected':''}>Старший мастер</option><option value="Младший мастер" ${m.role==='Младший мастер'?'selected':''}>Младший мастер</option></select></div></div><div class="field"><label>Стаж</label><input name="experience" value="${esc(m.experience)}" maxlength="80" required></div><div class="field"><label>Описание</label><textarea name="description" maxlength="240" required>${esc(m.description)}</textarea></div><div class="inline-fields"><div class="field"><label>Начало</label><input name="start" type="time" value="${s.start}"></div><div class="field"><label>Конец</label><input name="end" type="time" value="${s.end}"></div></div><div class="field"><label>Выходной</label><select name="offDay"><option value="-1" ${Number(s.offDay)===-1?'selected':''}>Без выходных</option>${['Вс','Пн','Вт','Ср','Чт','Пт','Сб'].map((d,i)=>`<option value="${i}" ${Number(s.offDay)===i?'selected':''}>${d}</option>`).join('')}</select></div><div class="inline-fields"><div class="field"><label>Перерыв с</label><input name="breakStart" type="time" value="${s.breakStart}"></div><div class="field"><label>до</label><input name="breakEnd" type="time" value="${s.breakEnd}"></div></div><p class="field-error" data-auth-error></p><button class="primary" type="submit">Сохранить всё</button></form></details>`;
  }).join('')}</div>`, 'Мастера', 'Нажмите на мастера, чтобы изменить его данные');
}

function servicesPage() {
  return staffLayout(`<div class="services-grid">${store.get().services.map(s=>`<form class="edit-card service-form" data-service-id="${s.id}"><h3>${esc(s.name)}</h3><div class="field"><label>Название</label><input name="name" value="${esc(s.name)}" maxlength="80"></div><div class="field"><label>Описание</label><input name="description" value="${esc(s.description)}"></div><div class="inline-fields"><div class="field"><label>Цена, сом</label><input name="price" type="number" min="0" value="${s.price}"></div><div class="field"><label>Длительность</label><select name="duration">${[15,20,30,40,45,60,75,90].map(v=>`<option value="${v}" ${s.duration===v?'selected':''}>${v} мин</option>`).join('')}</select></div></div><label class="consent" style="color:#4a4e48"><input name="active" type="checkbox" ${s.active?'checked':''}> Доступна для новых записей</label><button class="primary" type="submit" style="margin-top:17px">Сохранить</button></form>`).join('')}<button class="edit-card" data-add-service style="min-height:180px;font-size:18px;border-style:dashed">+ Добавить услугу</button></div>`, 'Услуги', 'Цена и длительность синхронизированы с клиентской записью');
}

function masterPage() {
  const state=store.get(), m=activeMaster();
  const items=state.bookings.filter(b=>b.masterId===m.id&&b.date===ui.masterDate&&['confirmed','arrived','in_progress','completed'].includes(b.status)).sort((a,b)=>a.time.localeCompare(b.time));
  const content=`<div class="master-day"><section class="timeline">${items.length?items.map(b=>`<article class="timeline-item"><div class="timeline-time">${b.time}<small>до ${b.end}</small></div><div class="timeline-client"><strong>${esc(b.client)}</strong><small>${esc(b.serviceSnapshot)}</small></div><div class="timeline-actions">${badge(b.status)}<a class="call-button" href="tel:${esc(b.phone)}" aria-label="Позвонить клиенту ${esc(b.client)}">Позвонить</a></div></article>`).join(''):`<div class="staff-card empty"><h3>Записей пока нет</h3><p>Новые записи появятся здесь автоматически.</p></div>`}</section></div>`;
  return staffLayout(content, `Записи · ${shortDate(ui.masterDate)}`, '', 'master');
}
function masterReport() {
  const state=store.get(), m=activeMaster();
  const items=state.bookings.filter(b=>b.masterId===m.id&&b.date===ui.masterDate&&!['cancelled','no_show'].includes(b.status)).sort((a,b)=>a.time.localeCompare(b.time));
  const gross=items.reduce((sum,b)=>sum+Number(b.priceSnapshot||0),0);
  const payout=Math.round(gross*.6);
  const rows=items.map(b=>`<tr><td><b>${b.time}</b></td><td>${esc(b.client)}</td><td>${esc(b.serviceSnapshot)}</td><td>${badge(b.status)}</td><td><b>${money(b.priceSnapshot||0)}</b></td><td><b>${money(Math.round(Number(b.priceSnapshot||0)*.6))}</b></td></tr>`).join('');
  const content=`<div class="master-day report-page"><section class="report-summary"><div><small>Записей</small><strong>${items.length}</strong></div><div><small>Сумма услуг</small><strong>${money(gross)}</strong></div><div class="report-payout"><small>Ваша доля · 60%</small><strong>${money(payout)}</strong></div></section><section class="staff-card"><div class="toolbar"><strong>Записи за ${dateLabel(ui.masterDate)}</strong></div>${rows?`<div class="table-wrap"><table><thead><tr><th>Время</th><th>Клиент</th><th>Услуга</th><th>Статус</th><th>Сумма</th><th>Ваши 60%</th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="empty"><h3>За этот день записей нет</h3><p>Выберите другой день стрелками сверху.</p></div>`}</section><p class="report-note">Расчёт предварительный: отменённые записи и неявки не учитываются.</p></div>`;
  return staffLayout(content, `${m.name} · отчёт`, dateLabel(ui.masterDate,{weekday:'long'}), 'master');
}
function masterSchedule() {
  const m=activeMaster(), s=store.get().schedules[m.id];
  const offDay = Number(s.offDay) === -1 ? 'Без выходных' : ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'][s.offDay];
  return staffLayout(`<div class="master-day"><section class="staff-card"><div class="toolbar"><strong>Мой обычный график</strong></div><div style="padding:24px"><dl class="detail-list"><dt>Рабочее время</dt><dd>${s.start}–${s.end}</dd><dt>Перерыв</dt><dd>${s.breakStart}–${s.breakEnd}</dd><dt>Выходной</dt><dd>${offDay}</dd></dl><p style="color:#777c73;margin-top:24px">Чтобы изменить график, обратитесь к администратору. Кабинет мастера доступен только для просмотра.</p></div></section></div>`, `${m.name} · график`, 'Личное расписание без возможности редактирования', 'master');
}

function renderModal() {
  if (!ui.modal) return '';
  const close = `<button class="icon-btn" data-close-modal aria-label="Закрыть">×</button>`;
  if (ui.modal.type === 'confirmStatus') {
    const booking = store.get().bookings.find((item) => item.id === ui.modal.id);
    const meta = statusMeta[ui.modal.status];
    if (!booking || !meta) return '';
    return `<div class="modal-backdrop"><section class="modal confirm-modal" role="alertdialog" aria-modal="true"><div class="modal-head"><h2>Подтвердите действие</h2>${close}</div><p>Изменить статус записи клиента <strong>${esc(booking.client)}</strong> на «${meta.label}»?</p><p class="confirm-note">Это действие легко нажать случайно, поэтому требуется подтверждение.</p><div class="modal-actions"><button class="secondary" type="button" data-close-modal>Назад</button><button class="danger" data-confirm-transition="${booking.id}" data-status="${ui.modal.status}">Да, ${meta.label.toLowerCase()}</button></div></section></div>`;
  }
  if (ui.modal.type === 'booking') {
    const b = ui.modal.id ? store.get().bookings.find(x=>x.id===ui.modal.id) : null;
    if (!b) return '';
    const allowed=transitions[b.status]||[];
    return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><h2 id="modal-title">${esc(b.client)}</h2>${close}</div><dl class="detail-list"><dt>Телефон</dt><dd><a href="tel:${esc(b.phone)}">${esc(b.phone)}</a></dd><dt>Мастер</dt><dd>${masterById(b.masterId).name}</dd><dt>Услуга</dt><dd>${esc(b.serviceSnapshot)} · ${bookingPrice(b)}</dd><dt>Время</dt><dd>${dateLabel(b.date)} · ${b.time}–${b.end}</dd><dt>Статус</dt><dd>${badge(b.status)}</dd><dt>Комментарий</dt><dd>${esc(b.note)||'—'}</dd></dl><div class="modal-actions"><button class="secondary" data-reschedule="${b.id}">Перенести</button>${allowed.map(s=>`<button class="${s==='cancelled'?'danger':'primary'}" data-transition="${b.id}" data-status="${s}">${statusMeta[s].label}</button>`).join('')}</div></section></div>`;
  }
  if (ui.modal.type === 'new' || ui.modal.type === 'reschedule') {
    const current = ui.modal.id ? store.get().bookings.find(b=>b.id===ui.modal.id) : null;
    const defaultMaster=ui.modal.masterId||current?.masterId||allMasters()[0].id;
    const bookingDate=current?.date||ui.modal.date||ui.receptionDate;
    return `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>${current?'Перенести запись':'Новая запись'}</h2>${close}</div><form id="staff-booking-form" data-booking-id="${current?.id||''}"><input name="date" type="hidden" value="${bookingDate}">${current?'':`<div class="field"><label>Имя клиента <small>(необязательно)</small></label><input name="client" maxlength="80"></div><div class="field"><label>WhatsApp номер</label><input name="phone" required inputmode="tel" autocomplete="tel" placeholder="+996 555 123 456"></div><div class="field"><label>Услуга</label><select name="serviceId">${store.get().services.filter(s=>s.active).map(s=>`<option value="${s.id}">${s.name} · ${s.duration} мин</option>`).join('')}</select></div>`}<div class="inline-fields"><div class="field"><label>Мастер</label><select name="masterId">${allMasters().map(m=>`<option value="${m.id}" ${defaultMaster===m.id?'selected':''}>${m.name}</option>`).join('')}</select></div><div class="field"><label>Время</label><input name="time" type="time" step="1800" value="${current?.time||ui.modal.time||'10:00'}"></div></div><p class="field-error" data-staff-form-error></p><div class="modal-actions"><button class="secondary" type="button" data-close-modal>Отмена</button><button class="primary" type="submit">${current?'Сохранить перенос':'Создать запись'}</button></div></form></section></div>`;
  }
  if (ui.modal.type === 'service') return `<div class="modal-backdrop"><section class="modal"><div class="modal-head"><h2>Новая услуга</h2>${close}</div><form id="new-service-form"><div class="field"><label>Название</label><input name="name" required></div><div class="field"><label>Описание</label><input name="description"></div><div class="inline-fields"><div class="field"><label>Цена</label><input name="price" type="number" min="0" value="500"></div><div class="field"><label>Длительность</label><select name="duration">${[15,20,30,40,45,60,75].map(v=>`<option value="${v}">${v} мин</option>`).join('')}</select></div></div><div class="modal-actions"><button class="secondary" type="button" data-close-modal>Отмена</button><button class="primary">Добавить</button></div></form></section></div>`;
  return '';
}

function render() {
  const path=route();
  if(path==='/login'&&store.get().role==='admin'){go('/reception');return}
  if(path==='/login'&&store.get().role==='master'&&store.get().activeMasterId){go('/master');return}
  const protectedReception=path.startsWith('/reception'), protectedMaster=path.startsWith('/master');
  if (protectedReception && store.get().role!=='admin') { go('/login'); return; }
  if (protectedMaster && store.get().role!=='master') { go('/login'); return; }
  const pages = {'/':landing,'/booking':booking,'/booking/success':success,'/login':login,'/reception':receptionCalendar,'/reception/requests':requestsPage,'/reception/schedule':schedulePage,'/reception/services':servicesPage,'/master':masterPage,'/master/report':masterReport,'/master/schedule':masterSchedule};
  app.innerHTML=(pages[path]||landing)();
  document.title = path === '/' ? 'Rijal — барбершоп №1 в Оше' : `Rijal · ${path.includes('reception')?'Ресепшн':path.includes('master')?'Мастер':'Запись'}`;
  if (ui.modal) setTimeout(()=>document.querySelector('.modal input, .modal select, .modal textarea, .modal button')?.focus());
}

let calendarDrag = null;
let bookingDrag = null;
let suppressBookingClick = false;
const activeTouchPointers = new Map();
let twoFingerPan = null;
const calendarMinuteAt = (track, clientY) => {
  const rect = track.getBoundingClientRect();
  const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
  return Math.max(CALENDAR_START, Math.min(CALENDAR_END - 30, Math.floor((CALENDAR_START + (y / CALENDAR_HOUR_HEIGHT) * 60) / 30) * 30));
};
const formatCalendarTime = (value) => `${String(Math.floor(value / 60)).padStart(2,'0')}:${String(value % 60).padStart(2,'0')}`;
const updateCalendarSelection = (clientY) => {
  if (!calendarDrag) return;
  const current = calendarMinuteAt(calendarDrag.track, clientY);
  const start = Math.min(calendarDrag.anchor, current);
  const end = Math.max(calendarDrag.anchor + 30, current + 30);
  calendarDrag.start = start;
  calendarDrag.selection.style.top = `${((start - CALENDAR_START) / 60) * CALENDAR_HOUR_HEIGHT}px`;
  calendarDrag.selection.style.height = `${Math.max(16, ((end - start) / 60) * CALENDAR_HOUR_HEIGHT)}px`;
};
const clearBookingDropPreview = () => {
  document.querySelectorAll('.booking-drop-preview').forEach((item) => item.remove());
  document.querySelectorAll('.day-track.is-drop-target').forEach((item) => item.classList.remove('is-drop-target'));
};
const stopCalendarDrag = () => {
  if (!calendarDrag) return;
  if (calendarDrag.track.hasPointerCapture?.(calendarDrag.pointerId)) calendarDrag.track.releasePointerCapture(calendarDrag.pointerId);
  calendarDrag.selection.remove();
  calendarDrag = null;
};
const stopBookingDrag = () => {
  if (!bookingDrag) return;
  if (bookingDrag.card.hasPointerCapture?.(bookingDrag.pointerId)) bookingDrag.card.releasePointerCapture(bookingDrag.pointerId);
  bookingDrag.card.classList.remove('is-dragging');
  bookingDrag = null;
  clearBookingDropPreview();
  suppressBookingClick = false;
};
const updateBookingDropPreview = (clientX, clientY) => {
  if (!bookingDrag) return;
  clearBookingDropPreview();
  const track = document.elementFromPoint(clientX, clientY)?.closest('[data-calendar-track]');
  if (!track || track.classList.contains('is-off')) {
    bookingDrag.targetTrack = null;
    return;
  }
  const booking = store.get().bookings.find((item) => item.id === bookingDrag.id);
  if (!booking) return;
  const start = calendarMinuteAt(track, clientY);
  const time = formatCalendarTime(start);
  const service = serviceById(booking.serviceId);
  const valid = isSlotFree({ masterId: track.dataset.masterId, serviceId: booking.serviceId, date: track.dataset.date, time, ignoreId: booking.id });
  const preview = document.createElement('div');
  preview.className = `booking-drop-preview${valid ? '' : ' is-invalid'}`;
  preview.style.top = `${((start - CALENDAR_START) / 60) * CALENDAR_HOUR_HEIGHT}px`;
  preview.style.height = `${Math.max(28, (service.duration / 60) * CALENDAR_HOUR_HEIGHT)}px`;
  preview.textContent = valid ? `Перенести на ${time}` : 'Это время недоступно';
  track.append(preview);
  track.classList.add('is-drop-target');
  Object.assign(bookingDrag, { targetTrack: track, time, valid });
};

document.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch') {
    activeTouchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (activeTouchPointers.size >= 2) {
      event.preventDefault();
      stopCalendarDrag();
      stopBookingDrag();
      const scroll = event.target.closest('.calendar-scroll') || document.querySelector('.calendar-scroll');
      const points = [...activeTouchPointers.values()].slice(0, 2);
      if (scroll) twoFingerPan = { scroll, x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2, left: scroll.scrollLeft, top: scroll.scrollTop };
      return;
    }
  }
  if (twoFingerPan) return;
  const card = event.target.closest('.booking-block[data-booking-id]');
  if (card && event.button === 0) {
    event.preventDefault();
    bookingDrag = { id: card.dataset.bookingId, card, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false, targetTrack: null, valid: false };
    card.setPointerCapture?.(event.pointerId);
    return;
  }
  const track = event.target.closest('[data-calendar-track]');
  if (!track || event.target.closest('.booking-block') || track.classList.contains('is-off') || event.button !== 0) return;
  event.preventDefault();
  const selection = document.createElement('div');
  selection.className = 'slot-selection';
  track.append(selection);
  calendarDrag = { track, selection, anchor: calendarMinuteAt(track, event.clientY), start: calendarMinuteAt(track, event.clientY), pointerId: event.pointerId };
  track.setPointerCapture?.(event.pointerId);
  updateCalendarSelection(event.clientY);
});
document.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' && activeTouchPointers.has(event.pointerId)) activeTouchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (twoFingerPan && activeTouchPointers.size >= 2) {
    event.preventDefault();
    const points = [...activeTouchPointers.values()].slice(0, 2);
    const x = (points[0].x + points[1].x) / 2, y = (points[0].y + points[1].y) / 2;
    twoFingerPan.scroll.scrollLeft = twoFingerPan.left - (x - twoFingerPan.x);
    twoFingerPan.scroll.scrollTop = twoFingerPan.top - (y - twoFingerPan.y);
    return;
  }
  if (bookingDrag && event.pointerId === bookingDrag.pointerId) {
    if (!bookingDrag.moved && Math.hypot(event.clientX - bookingDrag.startX, event.clientY - bookingDrag.startY) > 5) {
      bookingDrag.moved = true;
      suppressBookingClick = true;
      bookingDrag.card.classList.add('is-dragging');
    }
    if (bookingDrag.moved) updateBookingDropPreview(event.clientX, event.clientY);
    return;
  }
  if (calendarDrag && event.pointerId === calendarDrag.pointerId) updateCalendarSelection(event.clientY);
});
document.addEventListener('pointerup', (event) => {
  if (event.pointerType === 'touch') {
    const wasPanning = Boolean(twoFingerPan);
    activeTouchPointers.delete(event.pointerId);
    if (wasPanning) {
      if (activeTouchPointers.size < 2) twoFingerPan = null;
      stopCalendarDrag();
      stopBookingDrag();
      return;
    }
  }
  if (bookingDrag && event.pointerId === bookingDrag.pointerId) {
    const drag = bookingDrag;
    bookingDrag = null;
    if (drag.card.hasPointerCapture?.(event.pointerId)) drag.card.releasePointerCapture(event.pointerId);
    drag.card.classList.remove('is-dragging');
    if (!drag.moved) {
      suppressBookingClick = false;
      clearBookingDropPreview();
      return;
    }
    event.preventDefault();
    const booking = store.get().bookings.find((item) => item.id === drag.id);
    if (!drag.targetTrack || !drag.valid || !booking) {
      clearBookingDropPreview();
      toast('Сюда перенести нельзя: время занято или недоступно');
      setTimeout(() => { suppressBookingClick = false; }, 0);
      return;
    }
    const service = serviceById(booking.serviceId);
    const nextMasterId = drag.targetTrack.dataset.masterId;
    const nextDate = drag.targetTrack.dataset.date;
    const previousMaster = masterById(booking.masterId)?.name;
    store.update((state) => {
      const item = state.bookings.find((record) => record.id === booking.id);
      Object.assign(item, { masterId: nextMasterId, date: nextDate, time: drag.time, end: endTime(drag.time, service.duration) });
    });
    clearBookingDropPreview();
    toast(`${booking.client}: ${previousMaster} → ${masterById(nextMasterId).name}, ${drag.time}`);
    render();
    setTimeout(() => { suppressBookingClick = false; }, 0);
    return;
  }
  if (!calendarDrag || event.pointerId !== calendarDrag.pointerId) return;
  updateCalendarSelection(event.clientY);
  const { track, start } = calendarDrag;
  if (track.hasPointerCapture?.(event.pointerId)) track.releasePointerCapture(event.pointerId);
  const workStart = timeToMinutes(track.dataset.workStart), workEnd = timeToMinutes(track.dataset.workEnd);
  const breakStart = timeToMinutes(track.dataset.breakStart), breakEnd = timeToMinutes(track.dataset.breakEnd);
  calendarDrag = null;
  if (start < workStart || start >= workEnd || (start >= breakStart && start < breakEnd)) {
    toast(start >= breakStart && start < breakEnd ? 'Это время отмечено как перерыв' : 'Выберите время внутри рабочей смены');
    render();
    return;
  }
  ui.modal = { type: 'new', masterId: track.dataset.masterId, date: track.dataset.date, time: formatCalendarTime(start) };
  render();
});
document.addEventListener('pointercancel', () => {
  activeTouchPointers.clear(); twoFingerPan = null;
  if (calendarDrag) {
    if (calendarDrag.track.hasPointerCapture?.(calendarDrag.pointerId)) calendarDrag.track.releasePointerCapture(calendarDrag.pointerId);
    calendarDrag.selection.remove(); calendarDrag = null;
  }
  if (bookingDrag) {
    if (bookingDrag.card.hasPointerCapture?.(bookingDrag.pointerId)) bookingDrag.card.releasePointerCapture(bookingDrag.pointerId);
    bookingDrag.card.classList.remove('is-dragging'); bookingDrag = null; clearBookingDropPreview();
  }
  suppressBookingClick = false;
});

document.addEventListener('click', (event) => {
  const t=event.target.closest('button,[data-booking-detail],tr'); if(!t)return;
  if(t.dataset.go){ui.modal=null;go(t.dataset.go);return}
  if(t.dataset.scroll){document.querySelector(`#${t.dataset.scroll}`)?.scrollIntoView();return}
  if(t.hasAttribute('data-book-junior')){ui.booking={...ui.booking,step:3,masterId:'islombek',serviceId:'junior-haircut',date:localDate(),time:null};go('/booking');return}
  if(t.dataset.bookMaster){ui.booking={...ui.booking,step:2,masterId:t.dataset.bookMaster,time:null};go('/booking');return}
  if(t.dataset.bookService){ui.booking={...ui.booking,step:1,serviceId:t.dataset.bookService,time:null};go('/booking');return}
  if(t.dataset.selectMaster){ui.booking.masterId=t.dataset.selectMaster;ui.booking.time=null;render();return}
  if(t.dataset.selectService){ui.booking.serviceId=t.dataset.selectService;ui.booking.time=null;render();return}
  if(t.dataset.selectDate){ui.booking.date=t.dataset.selectDate;ui.booking.time=null;render();return}
  if(t.dataset.selectTime){ui.booking.time=t.dataset.selectTime;render();return}
  if(t.hasAttribute('data-book-next')&&stepValid()){ui.booking.step++;render();return}
  if(t.hasAttribute('data-book-back')){if(ui.booking.step===1)go('/');else{ui.booking.step--;render()}return}
  if(t.hasAttribute('data-logout')){store.update(s=>{s.role=null;s.activeMasterId=null});go('/login');return}
  if(t.dataset.dateShift){ui.receptionDate=addDays(ui.receptionDate,Number(t.dataset.dateShift));render();return}
  if(t.hasAttribute('data-date-today')){ui.receptionDate=localDate();render();return}
  if(t.dataset.masterDateShift){ui.masterDate=addDays(ui.masterDate,Number(t.dataset.masterDateShift));render();return}
  if(t.hasAttribute('data-master-today')){ui.masterDate=localDate();render();return}
  if(t.hasAttribute('data-new-booking')){ui.modal={type:'new'};render();return}
  if(t.dataset.quickBook){ui.modal={type:'new',masterId:t.dataset.quickBook};render();return}
  if(t.dataset.bookingDetail){if(suppressBookingClick)return;ui.modal={type:'booking',id:t.dataset.bookingDetail};render();return}
  if(t.hasAttribute('data-close-modal')||event.target.classList.contains('modal-backdrop')){ui.modal=null;render();return}
  if(t.dataset.transition){const id=t.dataset.transition,status=t.dataset.status;if(['cancelled','no_show'].includes(status)){ui.modal={type:'confirmStatus',id,status};render();return}store.update(s=>{const b=s.bookings.find(x=>x.id===id);if(b&&transitions[b.status]?.includes(status))b.status=status});ui.modal=null;toast(`Статус изменён: ${statusMeta[status].label}`);render();return}
  if(t.dataset.confirmTransition){const id=t.dataset.confirmTransition,status=t.dataset.status;store.update(s=>{const b=s.bookings.find(x=>x.id===id);if(b&&transitions[b.status]?.includes(status))b.status=status});ui.modal=null;toast(`Статус изменён: ${statusMeta[status].label}`);render();return}
  if(t.dataset.reschedule){ui.modal={type:'reschedule',id:t.dataset.reschedule};render();return}
  if(t.hasAttribute('data-add-service')){ui.modal={type:'service'};render();return}
  if(t.hasAttribute('data-mobile-nav')){document.querySelector('.staff-shell')?.classList.add('nav-open');return}
  if(t.hasAttribute('data-close-nav')){document.querySelector('.staff-shell')?.classList.remove('nav-open');return}
});

document.addEventListener('input',(event)=>{
  if(event.target.matches('[data-filter-search]')){ui.filters.search=event.target.value;render()}
});
document.addEventListener('change',(event)=>{
  if(event.target.matches('[data-filter-status]')){ui.filters.status=event.target.value;render()}
  if(event.target.matches('[data-filter-master]')){ui.filters.masterId=event.target.value;render()}
  if(event.target.matches('[data-master-view]')){ui.masterViewId=event.target.value;render()}
});

document.addEventListener('submit',async (event)=>{
  event.preventDefault(); const form=event.target; const fd=new FormData(form);
  if(form.id==='staff-login-form'){
    const login=String(fd.get('login')||'').trim().toLowerCase();
    const pin=String(fd.get('pin')||'').trim();
    const state=store.get();
    if(login===String(state.adminAuth.login).toLowerCase()&&pin===state.adminAuth.pin){store.update(s=>{s.role='admin';s.activeMasterId=null});go('/reception');return}
    const master=state.masters.find(item=>String(item.login).toLowerCase()===login&&item.pin===pin);
    if(master){ui.masterViewId=master.id;ui.masterDate=localDate();store.update(s=>{s.role='master';s.activeMasterId=master.id});go('/master');return}
    form.querySelector('[data-login-error]').textContent='Неверный логин или код.';
    return;
  }
  if(form.id==='admin-auth-form'){
    const login=String(fd.get('login')||'').trim();const pin=String(fd.get('pin')||'').trim();const error=form.querySelector('[data-auth-error]');
    if(!login){error.textContent='Введите логин.';return}
    if(!/^\d{4}$/.test(pin)){error.textContent='Код должен состоять из 4 цифр.';return}
    if(store.get().masters.some(master=>String(master.login).toLowerCase()===login.toLowerCase())){error.textContent='Этот логин уже используется мастером.';return}
    store.update(state=>state.adminAuth={login,pin});toast('Доступ администратора сохранён');render();return;
  }
  if(form.id==='booking-form'){
    ui.booking.client=String(fd.get('client')||'').trim();ui.booking.phone=String(fd.get('phone')||'').trim();ui.booking.note=String(fd.get('note')||'').trim();
    const digits=ui.booking.phone.replace(/\D/g,'');let valid=true;
    form.querySelector('[data-error="client"]').textContent='';
    form.querySelector('[data-error="phone"]').textContent=digits.length<8||digits.length>15?'Введите корректный номер телефона':'';if(digits.length<8||digits.length>15)valid=false;
    if(!valid)return;
    if(!isSlotFree({masterId:ui.booking.masterId,serviceId:ui.booking.serviceId,date:ui.booking.date,time:ui.booking.time})){toast('Это время уже занято. Выберите другое.');ui.booking.step=3;render();return}
    const s=serviceById(ui.booking.serviceId);store.update(state=>state.bookings.push({id:uid(),masterId:ui.booking.masterId,serviceId:s.id,date:ui.booking.date,time:ui.booking.time,end:endTime(ui.booking.time,s.duration),status:'pending',client:ui.booking.client||'Клиент без имени',phone:ui.booking.phone,note:ui.booking.note,source:'web',createdAt:new Date().toISOString(),priceSnapshot:s.price,priceFromSnapshot:Boolean(s.priceFrom),serviceSnapshot:s.name}));go('/booking/success');return;
  }
  if(form.id==='staff-booking-form'){
    const id=form.dataset.bookingId;const old=id?store.get().bookings.find(b=>b.id===id):null;const serviceId=old?.serviceId||fd.get('serviceId');const payload={masterId:String(fd.get('masterId')),serviceId:String(serviceId),date:String(fd.get('date')),time:String(fd.get('time')),ignoreId:id||undefined};
    if(!isSlotFree(payload)){form.querySelector('[data-staff-form-error]').textContent='Это время занято или находится вне графика мастера.';return}
    const s=serviceById(payload.serviceId);
    store.update(state=>{if(old){const b=state.bookings.find(x=>x.id===id);Object.assign(b,{masterId:payload.masterId,date:payload.date,time:payload.time,end:endTime(payload.time,s.duration)})}else state.bookings.push({id:uid(),masterId:payload.masterId,serviceId:s.id,date:payload.date,time:payload.time,end:endTime(payload.time,s.duration),status:'confirmed',client:String(fd.get('client')).trim()||'Клиент без имени',phone:String(fd.get('phone')).trim(),note:String(fd.get('note')||''),source:'reception',createdAt:new Date().toISOString(),priceSnapshot:s.price,priceFromSnapshot:Boolean(s.priceFrom),serviceSnapshot:s.name})});ui.modal=null;toast(old?'Запись перенесена':'Запись создана');render();return;
  }
  if(form.classList.contains('master-form')){
    const id=form.dataset.masterId;const start=String(fd.get('start'));const end=String(fd.get('end'));const breakStart=String(fd.get('breakStart'));const breakEnd=String(fd.get('breakEnd'));
    const login=String(fd.get('login')||'').trim();const pin=String(fd.get('pin')||'').trim();const error=form.querySelector('[data-auth-error]');
    if(!login){error.textContent='Введите логин мастера.';return}
    if(!/^\d{4}$/.test(pin)){error.textContent='Код должен состоять из 4 цифр.';return}
    if(login.toLowerCase()===String(store.get().adminAuth.login).toLowerCase()||store.get().masters.some(item=>item.id!==id&&String(item.login).toLowerCase()===login.toLowerCase())){error.textContent='Этот логин уже используется.';return}
    if(start>=end||breakStart>=breakEnd){toast('Проверьте рабочее время и перерыв');return}
    const file=fd.get('photo');let photo=masterById(id).photo;
    if(file?.size){try{photo=await optimizePhoto(file)}catch{toast('Не удалось обработать фотографию');return}}
    store.update(state=>{const master=state.masters.find(item=>item.id===id);Object.assign(master,{name:String(fd.get('name')).trim(),role:String(fd.get('role')).trim(),experience:String(fd.get('experience')).trim(),description:String(fd.get('description')).trim(),photo,login,pin});state.schedules[id]={start,end,offDay:Number(fd.get('offDay')),breakStart,breakEnd}});
    toast('Данные мастера сохранены');render();return;
  }
  if(form.classList.contains('service-form')){const id=form.dataset.serviceId;store.update(state=>{const s=state.services.find(x=>x.id===id);Object.assign(s,{name:String(fd.get('name')),description:String(fd.get('description')),price:Number(fd.get('price')),duration:Number(fd.get('duration')),active:fd.has('active')})});toast('Услуга сохранена');render();return}
  if(form.id==='new-service-form'){store.update(state=>state.services.push({id:uid(),name:String(fd.get('name')),description:String(fd.get('description')),price:Number(fd.get('price')),duration:Number(fd.get('duration')),active:true}));ui.modal=null;toast('Услуга добавлена');render();return}
});

document.addEventListener('keydown',(event)=>{
  if(event.key==='Escape'&&ui.modal){ui.modal=null;render();return}
  if(event.key==='Tab'&&ui.modal){
    const modal=document.querySelector('.modal');if(!modal)return;
    const focusable=[...modal.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]')];
    if(!focusable.length)return;const first=focusable[0],last=focusable.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  }
});
window.addEventListener('hashchange',()=>{ui.modal=null;render();window.scrollTo(0,0)});
store.subscribe(()=>{});
render();

export const masters = [
  { id: 'amir', name: 'Алишер', initials: 'АЛ', role: 'Старший мастер', experience: '10 лет', description: 'Точная форма, сложные стрижки и персональная работа с образом.', photo: './assets/chief-master.png', offDay: 0, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'timur', name: 'Асатбек', initials: 'АС', role: 'Старший мастер', experience: '7 лет', description: 'Классические и современные мужские стрижки для любого типа волос.', photo: './assets/masters/master-02.png', offDay: 2, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'ruslan', name: 'Абдуллох', initials: 'АБ', role: 'Старший мастер', experience: '6 лет', description: 'Чистые переходы, фейды и аккуратная работа с деталями.', photo: './assets/masters/master-03.png', offDay: 3, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'azamat', name: 'Инятулло', initials: 'ИН', role: 'Старший мастер', experience: '5 лет', description: 'Мужские стрижки, оформление бороды и чёткий контур.', photo: './assets/masters/master-04.png', offDay: 4, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'daniyar', name: 'Билол', initials: 'БИ', role: 'Старший мастер', experience: '4 года', description: 'Практичные стрижки, которые легко укладывать каждый день.', photo: './assets/masters/master-05.png', offDay: 5, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'emir', name: 'Искандар', initials: 'ИС', role: 'Старший мастер', experience: '4 года', description: 'Аккуратная форма, естественная укладка и внимание к пожеланиям.', photo: './assets/masters/master-06.png', offDay: 6, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'arsen', name: 'Ойбек', initials: 'ОЙ', role: 'Старший мастер', experience: '3 года', description: 'Современные короткие стрижки и свежий образ без лишнего.', photo: './assets/masters/master-07.png', offDay: 0, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'ilyos', name: 'Ильёс', initials: 'ИЛ', role: 'Старший мастер', experience: 'Стаж уточняется', description: 'Аккуратная мужская стрижка с вниманием к форме и деталям.', photo: './assets/masters/ilyos.png', offDay: 2, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'firdavs', name: 'Фирдавс', initials: 'ФИ', role: 'Старший мастер', experience: 'Стаж уточняется', description: 'Аккуратные мужские стрижки, чистые переходы и внимание к деталям.', photo: './assets/masters/firdavs.png', offDay: -1, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'zikrullo', name: 'Зикрулло', initials: 'ЗИ', role: 'Младший мастер', experience: 'Стаж уточняется', description: 'Внимательная работа с формой, аккуратные переходы и чистый результат.', photo: './assets/masters/Zikrullo.png', offDay: -1, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'islombek', name: 'Исмоил', initials: 'ИС', role: 'Младший мастер', experience: 'Начинающий мастер', description: 'Внимателен к деталям, работает спокойно и аккуратно.', photo: './assets/masters/junior.png', offDay: 1, breakStart: '13:00', breakEnd: '14:00' },
];

export const defaultServices = [
  { id: 'haircut', name: 'Мужская стрижка', description: 'Стрижка с учётом формы и типа волос', duration: 45, price: 500, active: true },
  { id: 'beard', name: 'Оформление бороды', description: 'Форма бороды и чёткий контур', duration: 30, price: 200, priceFrom: true, active: true },
  { id: 'edging', name: 'Окантовка', description: 'Чистый контур волос и висков', duration: 15, price: 250, active: true },
  { id: 'toning', name: 'Тонировка', description: 'Ровный оттенок и естественный результат', duration: 30, price: 300, active: true },
  { id: 'styling', name: 'Укладка', description: 'Форма и фиксация под ваш образ', duration: 30, price: 300, priceFrom: true, active: true },
  { id: 'hair-wash', name: 'Мытьё головы', description: 'Очищение волос и кожи головы', duration: 15, price: 100, active: true },
  { id: 'face-mask', name: 'Маска для лица', description: 'Быстрый уход и свежий вид', duration: 20, price: 200, active: true },
  { id: 'face-cleaning', name: 'Чистка лица', description: 'Глубокое очищение кожи лица', duration: 60, price: 1000, active: true },
  { id: 'kids-haircut', name: 'Детская стрижка', description: 'Для мальчиков от 1 до 13 лет', duration: 40, price: 400, active: true },
  { id: 'vip-haircut', name: 'Стрижка VIP', description: 'Расширенный сервис и персональный уход', duration: 60, price: 800, active: true },
  { id: 'junior-haircut', name: 'Стрижка Junior', description: 'Мужская стрижка у нового мастера команды Rijal', duration: 60, price: 300, active: true, featured: false, masterIds: ['islombek'] },
];

export const statusMeta = {
  pending: { label: 'Ожидает звонка', tone: 'amber' },
  confirmed: { label: 'Подтверждена', tone: 'blue' },
  arrived: { label: 'Клиент пришёл', tone: 'violet' },
  in_progress: { label: 'В работе', tone: 'green' },
  completed: { label: 'Завершена', tone: 'gray' },
  cancelled: { label: 'Отменена', tone: 'red' },
  no_show: { label: 'Не пришёл', tone: 'red' },
};

export const transitions = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['arrived', 'cancelled', 'no_show'],
  arrived: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
};

export const pad = (n) => String(n).padStart(2, '0');
export const localDate = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const addDays = (dateString, amount) => {
  const d = new Date(`${dateString}T12:00:00`);
  d.setDate(d.getDate() + amount);
  return localDate(d);
};
export const dateLabel = (dateString, options = {}) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', ...options }).format(new Date(`${dateString}T12:00:00`));
export const shortDate = (dateString) => new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${dateString}T12:00:00`));
export const minutes = (time) => { const [h, m] = time.split(':').map(Number); return h * 60 + m; };
export const timeFromMinutes = (value) => `${pad(Math.floor(value / 60))}:${pad(value % 60)}`;
export const endTime = (start, duration) => timeFromMinutes(minutes(start) + duration);
export const uid = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

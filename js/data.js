export const masters = [
  { id: 'amir', name: 'Алишер', initials: 'АЛ', role: 'Главный мастер Rijal', offDay: 0, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'timur', name: 'Мастер 2', initials: '02', role: 'Барбер Rijal', offDay: 2, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'ruslan', name: 'Мастер 3', initials: '03', role: 'Барбер Rijal', offDay: 3, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'azamat', name: 'Мастер 4', initials: '04', role: 'Барбер Rijal', offDay: 4, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'daniyar', name: 'Мастер 5', initials: '05', role: 'Барбер Rijal', offDay: 5, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'emir', name: 'Мастер 6', initials: '06', role: 'Барбер Rijal', offDay: 6, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'arsen', name: 'Мастер 7', initials: '07', role: 'Барбер Rijal', offDay: 0, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'islombek', name: 'Исломбек', initials: 'ИС', role: 'Junior barber', offDay: 1, breakStart: '13:00', breakEnd: '14:00' },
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

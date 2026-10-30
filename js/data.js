export const masters = [
  { id: 'amir', name: 'Алишер', initials: 'АЛ', role: 'Стрижка, борода и полный образ', offDay: 1, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'timur', name: 'Тимур', initials: 'ТМ', role: 'Фейды и современные формы', offDay: 2, breakStart: '14:00', breakEnd: '15:00' },
  { id: 'ruslan', name: 'Руслан', initials: 'РС', role: 'Борода, контуры и уход', offDay: 3, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'azamat', name: 'Азамат', initials: 'АЗ', role: 'Классика в современном стиле', offDay: 4, breakStart: '15:00', breakEnd: '15:45' },
  { id: 'daniyar', name: 'Данияр', initials: 'ДН', role: 'Короткие стрижки и фейды', offDay: 5, breakStart: '13:00', breakEnd: '14:00' },
  { id: 'emir', name: 'Эмир', initials: 'ЭМ', role: 'Форма, текстура и укладка', offDay: 6, breakStart: '14:00', breakEnd: '15:00' },
  { id: 'arsen', name: 'Арсен', initials: 'АР', role: 'Классическая стрижка и борода', offDay: 0, breakStart: '13:30', breakEnd: '14:30' },
];

export const defaultServices = [
  { id: 'haircut', name: 'Мужская стрижка', description: 'Подбор формы, стрижка и лёгкая укладка', duration: 45, price: 800, active: true },
  { id: 'beard', name: 'Оформление бороды', description: 'Форма, чёткий контур и уход', duration: 30, price: 400, active: true },
  { id: 'combo', name: 'Стрижка + борода', description: 'Полный образ за один визит', duration: 75, price: 1100, active: true },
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

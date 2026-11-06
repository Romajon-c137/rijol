import { addDays, defaultServices, endTime, localDate, masters, uid } from './data.js';

const KEY = 'rijal-demo-v2';

function seedBookings() {
  const today = localDate();
  const records = [
    ['amir', 'haircut', 0, '10:00', 'confirmed', 'Мурат', '+996 700 111 201'],
    ['amir', 'combo', 0, '15:00', 'pending', 'Бек', '+996 700 111 202'],
    ['timur', 'combo', 0, '11:00', 'confirmed', 'Ильяс', '+996 700 111 203'],
    ['ruslan', 'beard', 0, '16:30', 'arrived', 'Аскар', '+996 700 111 204'],
    ['azamat', 'haircut', 1, '09:30', 'pending', 'Канат', '+996 700 111 205'],
    ['daniyar', 'haircut', 1, '12:00', 'confirmed', 'Эрлан', '+996 700 111 206'],
    ['emir', 'beard', 1, '17:00', 'confirmed', 'Нурсултан', '+996 700 111 207'],
  ];
  return records.map(([masterId, serviceId, day, time, status, client, phone]) => {
    const service = defaultServices.find((item) => item.id === serviceId);
    return { id: uid(), masterId, serviceId, date: addDays(today, day), time, end: endTime(time, service.duration), status, client, phone, note: '', source: 'demo', createdAt: new Date().toISOString(), priceSnapshot: service.price, serviceSnapshot: service.name };
  });
}

function initialState() {
  const initialMasters = structuredClone(masters).map((master) => ({ ...master, login: master.id, pin: '1111' }));
  return {
    masters: initialMasters,
    services: structuredClone(defaultServices),
    bookings: [],
    schedules: Object.fromEntries(masters.map((m) => [m.id, { start: '08:00', end: '20:00', offDay: m.offDay, breakStart: '13:00', breakEnd: '14:00' }])),
    role: null,
    activeMasterId: 'amir',
    adminAuth: { login: 'admin', pin: '0000' },
  };
}

let state;
try { state = JSON.parse(localStorage.getItem(KEY)) || initialState(); } catch { state = initialState(); }
if ((state.copyVersion || 0) < 2) {
  state.services = state.services.map((service) => {
    const freshCopy = defaultServices.find((item) => item.id === service.id);
    return freshCopy ? { ...service, name: freshCopy.name, description: freshCopy.description } : service;
  });
  state.copyVersion = 2;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 3) {
  state.schedules = Object.fromEntries(masters.map((master) => {
    const current = state.schedules?.[master.id] || {};
    return [master.id, { ...current, start: '08:00', end: '20:00', offDay: current.offDay ?? master.offDay, breakStart: '13:00', breakEnd: '14:00' }];
  }));
  state.copyVersion = 3;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 4) {
  state.services = structuredClone(defaultServices);
  state.bookings = [];
  state.copyVersion = 4;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 5) {
  if (state.schedules?.amir) state.schedules.amir.offDay = 0;
  state.copyVersion = 5;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 6) {
  const juniorService = defaultServices.find((service) => service.id === 'junior-haircut');
  if (juniorService && !state.services.some((service) => service.id === juniorService.id)) state.services.push(structuredClone(juniorService));
  if (!state.schedules.islombek) state.schedules.islombek = { start: '08:00', end: '20:00', offDay: 1, breakStart: '13:00', breakEnd: '14:00' };
  state.copyVersion = 6;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 7) {
  state.masters = structuredClone(masters);
  masters.forEach((master) => {
    if (!state.schedules[master.id]) state.schedules[master.id] = { start: '08:00', end: '20:00', offDay: master.offDay, breakStart: '13:00', breakEnd: '14:00' };
  });
  state.copyVersion = 7;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 8) {
  const junior = state.masters?.find((master) => master.id === 'islombek');
  if (junior && junior.name === 'Исломбек') junior.name = 'Исмоил';
  state.copyVersion = 8;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 9) {
  const names = { timur: 'Асатбек', ruslan: 'Абдуллох', azamat: 'Инятулло', daniyar: 'Билол', emir: 'Искандар', arsen: 'Ойбек' };
  Object.entries(names).forEach(([id, name]) => {
    const master = state.masters?.find((item) => item.id === id);
    if (master && /^Мастер \d+$/.test(master.name)) master.name = name;
  });
  state.copyVersion = 9;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 10) {
  state.masters?.forEach((master) => {
    if (master.id === 'islombek' && ['Junior barber', 'Барбер Rijal'].includes(master.role)) master.role = 'Младший мастер';
    else if (['Главный мастер Rijal', 'Барбер Rijal'].includes(master.role)) master.role = 'Старший мастер';
  });
  state.copyVersion = 10;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 11) {
  state.adminAuth = state.adminAuth || { login: 'admin', pin: '0000' };
  state.masters?.forEach((master) => {
    master.login = master.login || master.id;
    master.pin = /^\d{4}$/.test(master.pin || '') ? master.pin : '1111';
  });
  state.role = null;
  state.copyVersion = 11;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 12) {
  const firdavs = masters.find((master) => master.id === 'firdavs');
  if (firdavs && !state.masters.some((master) => master.id === firdavs.id)) {
    state.masters.push({ ...structuredClone(firdavs), login: 'firdavs', pin: '1111' });
    state.schedules.firdavs = { start: '08:00', end: '20:00', offDay: -1, breakStart: '13:00', breakEnd: '14:00' };
  }
  state.copyVersion = 12;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 13) {
  state.bookings = [];
  state.copyVersion = 13;
  localStorage.setItem(KEY, JSON.stringify(state));
}
if ((state.copyVersion || 0) < 14) {
  const zikrullo = masters.find((master) => master.id === 'zikrullo');
  if (zikrullo && !state.masters.some((master) => master.id === zikrullo.id)) {
    state.masters.push({ ...structuredClone(zikrullo), login: 'zikrullo', pin: '1111' });
    state.schedules.zikrullo = { start: '08:00', end: '20:00', offDay: -1, breakStart: '13:00', breakEnd: '14:00' };
  }
  state.copyVersion = 14;
  localStorage.setItem(KEY, JSON.stringify(state));
}

const listeners = new Set();
export const store = {
  get: () => state,
  save(next = state) {
    state = next;
    localStorage.setItem(KEY, JSON.stringify(state));
    listeners.forEach((listener) => listener(state));
  },
  update(fn) { fn(state); this.save(); },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  reset() { this.save(initialState()); },
};

export function isSlotFree({ masterId, serviceId, date, time, ignoreId }) {
  const service = state.services.find((item) => item.id === serviceId);
  const schedule = state.schedules[masterId];
  if (!service || !schedule) return false;
  if (service.masterIds?.length && !service.masterIds.includes(masterId)) return false;
  const weekday = new Date(`${date}T12:00:00`).getDay();
  if (weekday === Number(schedule.offDay)) return false;
  const start = Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  const finish = start + Number(service.duration);
  const toMin = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  if (start < toMin(schedule.start) || finish > toMin(schedule.end)) return false;
  if (start < toMin(schedule.breakEnd) && toMin(schedule.breakStart) < finish) return false;
  return !state.bookings.some((booking) => booking.id !== ignoreId && booking.masterId === masterId && booking.date === date && !['cancelled', 'no_show'].includes(booking.status) && start < toMin(booking.end) && toMin(booking.time) < finish);
}

export function availableSlots(masterId, serviceId, date) {
  const result = [];
  const now = new Date();
  const today = localDate(now);
  const earliestToday = now.getHours() * 60 + now.getMinutes();
  for (let value = 8 * 60; value <= 20 * 60; value += 30) {
    if (date === today && value < earliestToday) continue;
    const time = `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
    if (isSlotFree({ masterId, serviceId, date, time })) result.push(time);
  }
  return result;
}

import {useEffect, useState} from 'react';
import GuestInput, {mergeGuestInput} from './GuestInput.jsx';
import {
  MAX_ADVANCE_DAYS,
  addDaysIsoDate,
  formatVietnameseDate,
  getTodayIsoDate,
  validateBookingDate,
} from '../shared/dateUtils.js';

const createEmptyForm = (initialRoomId) => ({
  roomId: initialRoomId ? String(initialRoomId) : '1',
  owner: 'Nam',
  title: '',
  date: getTodayIsoDate(),
  startTime: '09:00',
  endTime: '10:00',
  guests: [],
});

export default function BookingForm({initialRoomId}) {
  const today = getTodayIsoDate();
  const maxDate = addDaysIsoDate(today, MAX_ADVANCE_DAYS);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => createEmptyForm(initialRoomId));
  const [guestDraft, setGuestDraft] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms);
  }, []);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    const dateError = validateBookingDate(form.date);
    if (dateError) {
      setIsError(true);
      setMessage(dateError);
      return;
    }
    const guests = mergeGuestInput(form.guests, guestDraft);
    const payload = {...form, guests};
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (response.ok) {
      setIsError(false);
      setMessage('Đã đặt phòng');
      setForm((prev) => ({...prev, title: '', guests: []}));
      setGuestDraft('');
    } else {
      setIsError(true);
      setMessage(result.error);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input {...field('title')} /></label>
      <label>
        Ngày <input type="date" min={today} max={maxDate} {...field('date')} />
        <span className="field-hint">Đặt trước tối đa {MAX_ADVANCE_DAYS} ngày (đến {formatVietnameseDate(maxDate)})</span>
      </label>
      <label>Từ <input type="time" {...field('startTime')} /></label>
      <label>Đến <input type="time" {...field('endTime')} /></label>
      <GuestInput
        guests={form.guests}
        draft={guestDraft}
        onGuestsChange={(guests) => setForm((prev) => ({...prev, guests}))}
        onDraftChange={setGuestDraft}
      />
      <button type="submit" className="btn-primary">Đặt phòng</button>
      {message && <p className={isError ? 'form-message error-text' : 'form-message'}>{message}</p>}
    </form>
  );
}

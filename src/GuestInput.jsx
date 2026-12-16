export function mergeGuestInput(guests, rawText) {
  const candidates = rawText
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  if (candidates.length === 0) return guests;
  const seen = new Set(guests);
  const next = [...guests];
  for (const candidate of candidates) {
    if (!seen.has(candidate)) {
      seen.add(candidate);
      next.push(candidate);
    }
  }
  return next;
}

export default function GuestInput({
  guests,
  draft,
  onGuestsChange,
  onDraftChange,
  disabled = false,
  label = 'Khách mời',
}) {
  const addDraftGuests = () => {
    const next = mergeGuestInput(guests, draft);
    if (next !== guests) {
      onGuestsChange(next);
    }
    onDraftChange('');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addDraftGuests();
    }
  };

  const removeGuest = (guestToRemove) => {
    onGuestsChange(guests.filter((guest) => guest !== guestToRemove));
  };

  return (
    <div className="guest-field">
      <label className="guest-label">
        {label}
        <div className="guest-input-row">
          <input
            type="text"
            value={draft}
            disabled={disabled}
            placeholder="Nhập tên hoặc email khách mời"
            onChange={(event) => onDraftChange(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            type="button"
            className="btn-secondary guest-add-btn"
            disabled={disabled || !draft.trim()}
            onClick={addDraftGuests}
          >
            Thêm
          </button>
        </div>
      </label>
      {guests.length > 0 && (
        <ul className="guest-chips" aria-label="Danh sách khách mời">
          {guests.map((guest) => (
            <li key={guest} className="guest-chip">
              <span>{guest}</span>
              <button
                type="button"
                className="guest-chip-remove"
                disabled={disabled}
                aria-label={`Xóa ${guest}`}
                onClick={() => removeGuest(guest)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

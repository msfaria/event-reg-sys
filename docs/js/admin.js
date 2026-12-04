const currentUser = getUser();
if (!currentUser || currentUser.role !== 'admin') location.href = 'index.html';
renderNav();

const form = document.getElementById('event-form');
const formTitle = document.getElementById('form-title');
const cancelEditBtn = document.getElementById('cancel-edit');
const tbody = document.querySelector('#events tbody');

async function load() {
  try {
    const events = await api('/events');
    tbody.replaceChildren();
    if (!events.length) return emptyRow(tbody, 5, 'No events yet.');

    for (const ev of events) {
      const tr = document.createElement('tr');
      const actions = document.createElement('td');
      actions.append(button('Edit', () => startEdit(ev)), button('Delete', () => remove(ev)));
      tr.append(td(ev.title), td(fmtDate(ev.date)), td(ev.venue), td(`${ev.seatsLeft} / ${ev.seatLimit}`), actions);
      tbody.append(tr);
    }
  } catch (err) {
    showMsg(err.message, true);
  }
}

function startEdit(ev) {
  form.elements.id.value = ev._id;
  form.elements.title.value = ev.title;
  form.elements.date.value = fmtDate(ev.date);
  form.elements.venue.value = ev.venue;
  form.elements.seatLimit.value = ev.seatLimit;
  formTitle.textContent = 'Edit Event';
  cancelEditBtn.classList.remove('hidden');
  window.scrollTo(0, 0);
}

function resetForm() {
  form.reset();
  form.elements.id.value = '';
  formTitle.textContent = 'Add Event';
  cancelEditBtn.classList.add('hidden');
}

cancelEditBtn.addEventListener('click', resetForm);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    title: form.elements.title.value.trim(),
    date: form.elements.date.value,
    venue: form.elements.venue.value.trim(),
    seatLimit: Number(form.elements.seatLimit.value),
  };
  const id = form.elements.id.value;
  try {
    if (id) await api(`/events/${id}`, 'PUT', body);
    else await api('/events', 'POST', body);
    showMsg(id ? 'Event updated' : 'Event added');
    resetForm();
    load();
  } catch (err) {
    showMsg(err.message, true);
  }
});

async function remove(ev) {
  if (!confirm(`Delete "${ev.title}"?`)) return;
  try {
    const data = await api(`/events/${ev._id}`, 'DELETE');
    showMsg(data.message);
    if (form.elements.id.value === ev._id) resetForm();
    load();
  } catch (err) {
    showMsg(err.message, true);
  }
}

load();

if (!getUser()) location.href = 'login.html';
renderNav();
const tbody = document.querySelector('#mine tbody');

async function load() {
  try {
    const events = await api('/my-registrations');
    tbody.replaceChildren();
    if (!events.length) return emptyRow(tbody, 4, 'You have not registered for any events.');

    for (const ev of events) {
      const tr = document.createElement('tr');
      const action = document.createElement('td');
      action.append(button('Cancel', () => cancel(ev._id)));
      tr.append(td(ev.title), td(fmtDate(ev.date)), td(ev.venue), action);
      tbody.append(tr);
    }
  } catch (err) {
    showMsg(err.message, true);
  }
}

async function cancel(id) {
  try {
    const data = await api(`/events/${id}/register`, 'DELETE');
    showMsg(data.message);
    load();
  } catch (err) {
    showMsg(err.message, true);
  }
}

load();

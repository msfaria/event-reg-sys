renderNav();
const tbody = document.querySelector('#events tbody');

async function load() {
  try {
    const user = getUser();
    const events = await api('/events');
    const mine = new Set();
    if (user && user.role === 'user') {
      (await api('/my-registrations')).forEach((e) => mine.add(e._id));
    }

    tbody.replaceChildren();
    if (!events.length) return emptyRow(tbody, 5, 'No events yet.');

    for (const ev of events) {
      const tr = document.createElement('tr');
      tr.append(td(ev.title), td(fmtDate(ev.date)), td(ev.venue), td(`${ev.seatsLeft} / ${ev.seatLimit}`));

      const action = document.createElement('td');
      if (!user) action.textContent = 'Log in to register';
      else if (user.role === 'admin') action.textContent = '-';
      else if (mine.has(ev._id)) action.append(button('Cancel', () => act(ev._id, 'DELETE')));
      else if (ev.seatsLeft === 0) action.textContent = 'Full';
      else action.append(button('Register', () => act(ev._id, 'POST')));

      tr.append(action);
      tbody.append(tr);
    }
  } catch (err) {
    showMsg(err.message, true);
  }
}

// POST = register, DELETE = cancel
async function act(id, method) {
  try {
    const data = await api(`/events/${id}/register`, method);
    showMsg(data.message);
    load();
  } catch (err) {
    showMsg(err.message, true);
  }
}

load();

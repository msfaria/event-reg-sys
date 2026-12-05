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
      tr.append(td(ev.title), td(fmtDisplayDate(ev.date)), td(ev.venue), seatsCell(ev));

      let action;
      if (!user) action = actionCell(badge('Log in to register'));
      else if (user.role === 'admin') action = actionCell(badge('Admin view'));
      else if (mine.has(ev._id)) {
        action = actionCell(badge('Registered', 'ok'), button('Cancel', () => act(ev._id, 'DELETE'), 'danger', true));
      } else if (ev.seatsLeft === 0) action = actionCell(badge('Full'));
      else action = actionCell(button('Register', () => act(ev._id, 'POST'), 'primary', true));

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

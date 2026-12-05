// Shared helpers used by every page

function getUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.href = 'login.html';
}

// Calls the API with JSON + token; throws an Error with the server's message
async function api(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = 'Bearer ' + token;

  let res;
  try {
    res = await fetch(API_BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the server. If it was idle, wait about a minute and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) logout(); // token expired or invalid
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function renderNav() {
  const nav = document.getElementById('nav');
  const user = getUser();
  const current = location.pathname.split('/').pop() || 'index.html';

  const brand = document.createElement('a');
  brand.href = 'index.html';
  brand.className = 'brand';
  brand.textContent = 'Event Registration';
  nav.append(brand);

  const links = [['index.html', 'Events']];
  if (!user) links.push(['login.html', 'Login'], ['register.html', 'Register']);
  else if (user.role === 'admin') links.push(['admin.html', 'Admin Panel']);
  else links.push(['my.html', 'My Registrations']);

  for (const [href, text] of links) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    a.className = href === current ? 'link active' : 'link';
    nav.append(a);
  }
  if (user) {
    const span = document.createElement('span');
    span.className = 'user';
    span.textContent = `${user.name} (${user.role})`;
    nav.append(span, button('Logout', logout, 'secondary', true));
  }
}

// textContent is used everywhere (never innerHTML with data) to prevent XSS
function td(text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  return cell;
}

// variant: 'primary' | 'secondary' | 'danger'
function button(text, onClick, variant = 'secondary', small = false) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `btn btn-${variant}` + (small ? ' btn-sm' : '');
  b.textContent = text;
  b.addEventListener('click', onClick);
  return b;
}

function showMsg(text, isError = false) {
  const msg = document.getElementById('msg');
  msg.textContent = text;
  msg.className = isError ? 'alert alert-error' : 'alert alert-success';
}

function fmtDate(d) {
  return new Date(d).toISOString().slice(0, 10); // YYYY-MM-DD (used by date inputs)
}

// Readable date for display, e.g. "12 Dec 2026"
function fmtDisplayDate(d) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function badge(text, kind) {
  const span = document.createElement('span');
  span.className = kind ? `badge badge-${kind}` : 'badge';
  span.textContent = text;
  return span;
}

// "seatsLeft / seatLimit" with a muted highlight when few or none are left
function seatsCell(ev) {
  const cell = td(`${ev.seatsLeft} / ${ev.seatLimit}`);
  if (ev.seatsLeft === 0) cell.className = 'seats-none';
  else if (ev.seatsLeft <= 3) cell.className = 'seats-low';
  return cell;
}

// Table cell holding elements (buttons, badges) in a row
function actionCell(...children) {
  const cell = document.createElement('td');
  const wrap = document.createElement('div');
  wrap.className = 'actions';
  wrap.append(...children);
  cell.append(wrap);
  return cell;
}

function emptyRow(tbody, cols, text) {
  const tr = document.createElement('tr');
  const cell = td(text);
  cell.colSpan = cols;
  cell.className = 'empty';
  tr.append(cell);
  tbody.append(tr);
}

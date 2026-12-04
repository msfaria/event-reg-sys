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
  const links = [['index.html', 'Events']];
  if (!user) links.push(['login.html', 'Login'], ['register.html', 'Register']);
  else if (user.role === 'admin') links.push(['admin.html', 'Admin Panel']);
  else links.push(['my.html', 'My Registrations']);

  for (const [href, text] of links) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    nav.append(a);
  }
  if (user) {
    const span = document.createElement('span');
    span.textContent = `Logged in as ${user.name} (${user.role})`;
    nav.append(span, button('Logout', logout));
  }
}

// textContent is used everywhere (never innerHTML with data) to prevent XSS
function td(text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  return cell;
}

function button(text, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.addEventListener('click', onClick);
  return b;
}

function showMsg(text, isError = false) {
  const msg = document.getElementById('msg');
  msg.textContent = text;
  msg.className = isError ? 'error' : 'success';
}

function fmtDate(d) {
  return new Date(d).toISOString().slice(0, 10); // YYYY-MM-DD
}

function emptyRow(tbody, cols, text) {
  const tr = document.createElement('tr');
  const cell = td(text);
  cell.colSpan = cols;
  tr.append(cell);
  tbody.append(tr);
}

renderNav();

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  try {
    const data = await api('/auth/login', 'POST', {
      email: form.elements.email.value.trim(),
      password: form.elements.password.value,
    });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    location.href = data.user.role === 'admin' ? 'admin.html' : 'index.html';
  } catch (err) {
    showMsg(err.message, true);
  }
});

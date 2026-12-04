renderNav();

document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  try {
    const data = await api('/auth/register', 'POST', {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      password: form.elements.password.value,
    });
    showMsg(data.message);
    form.reset();
    setTimeout(() => (location.href = 'login.html'), 1200);
  } catch (err) {
    showMsg(err.message, true);
  }
});

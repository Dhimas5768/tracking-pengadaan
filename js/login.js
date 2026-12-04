const formLogin = document.getElementById('formLogin');
const loginError = document.getElementById('loginError');
const btnSubmit = document.getElementById('btnSubmit');
const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');
const loginCard = document.getElementById('loginCard');
const showAccessInfo = document.getElementById('showAccessInfo');
const returnToLogin = document.getElementById('returnToLogin');
const loginInfoPanel = document.querySelector('.login-info-panel');
const movingInfoPanel = document.querySelector('.login-moving-info');

togglePassword.addEventListener('click', () => {
  const isPasswordVisible = passwordInput.type === 'password';
  passwordInput.type = isPasswordVisible ? 'text' : 'password';
  togglePassword.setAttribute('aria-pressed', String(isPasswordVisible));
  togglePassword.setAttribute(
    'aria-label',
    isPasswordVisible ? 'Sembunyikan password' : 'Tampilkan password'
  );
});

showAccessInfo.addEventListener('click', () => {
  loginCard.classList.add('show-info');
  showAccessInfo.setAttribute('aria-expanded', 'true');
  loginInfoPanel.setAttribute('aria-hidden', 'false');
  movingInfoPanel.setAttribute('aria-hidden', 'false');
  returnToLogin.focus();
});

returnToLogin.addEventListener('click', () => {
  loginCard.classList.remove('show-info');
  showAccessInfo.setAttribute('aria-expanded', 'false');
  loginInfoPanel.setAttribute('aria-hidden', 'true');
  movingInfoPanel.setAttribute('aria-hidden', 'true');
  showAccessInfo.focus();
});

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.style.display = 'none';

  const email = document.getElementById('email').value.trim();
  const password = passwordInput.value;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !password || !emailPattern.test(email)) {
    loginError.textContent = 'Masukkan email yang valid dan password.';
    loginError.style.display = 'block';
    return;
  }

  btnSubmit.textContent = 'Memproses...';
  btnSubmit.disabled = true;

  const { error } = await db.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    loginError.textContent = 'Login gagal: Email atau password salah.';
    loginError.style.display = 'block';
    btnSubmit.textContent = 'Masuk ke Sistem';
    btnSubmit.disabled = false;
    return;
  }

  window.location.href = 'dashboard.html';
});
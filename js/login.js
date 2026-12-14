(() => {
const formLogin = document.getElementById('formLogin');
const loginError = document.getElementById('loginError');
const btnSubmit = document.getElementById('btnSubmit');
const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');

togglePassword.addEventListener('click', () => {
  const isPasswordVisible = passwordInput.type === 'password';
  passwordInput.type = isPasswordVisible ? 'text' : 'password';
  togglePassword.setAttribute('aria-pressed', String(isPasswordVisible));
  togglePassword.setAttribute(
    'aria-label',
    isPasswordVisible ? 'Sembunyikan password' : 'Tampilkan password'
  );
});

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (btnSubmit.disabled) return;
  loginError.style.display = 'none';

  if (!db) {
    loginError.textContent = 'Layanan sistem tidak dapat dimuat. Periksa koneksi internet lalu muat ulang halaman.';
    loginError.style.display = 'block';
    return;
  }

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

  try {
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
  } catch {
    loginError.textContent = 'Gagal terhubung ke server autentikasi. Periksa koneksi internet lalu coba lagi.';
    loginError.style.display = 'block';
    btnSubmit.textContent = 'Masuk ke Sistem';
    btnSubmit.disabled = false;
  }
});
})();
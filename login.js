var VALID_USERNAME = 'hrutwika';
var VALID_PASSWORD = 'hello123';

function checkAuthState() {
  var authUser = localStorage.getItem('authUser');
  var savedUser = localStorage.getItem('user');

  if (!authUser && savedUser) {
    try {
      authUser = JSON.parse(savedUser).username;
    } catch (error) {
      authUser = null;
    }
  }

  var loginSection = document.getElementById('loginSection');
  var alreadySection = document.getElementById('alreadyLoggedInSection');
  var currentUserName = document.getElementById('currentUserName');

  if (authUser) {
    if (loginSection) loginSection.style.display = 'none';
    if (alreadySection) alreadySection.style.display = 'block';
    if (currentUserName) currentUserName.textContent = authUser;
  } else {
    if (loginSection) loginSection.style.display = 'block';
    if (alreadySection) alreadySection.style.display = 'none';
  }
}

function fillDemoCredentials() {
  document.getElementById('username').value = VALID_USERNAME;
  document.getElementById('password').value = VALID_PASSWORD;
}

function togglePasswordVisibility() {
  var password = document.getElementById('password');
  if (password.type === 'password') {
    password.type = 'text';
  } else {
    password.type = 'password';
  }
}

function handleLogout() {
  localStorage.removeItem('authUser');
  localStorage.removeItem('user');
  if (typeof toast === 'function') toast('Signed out successfully');
  checkAuthState();
}

document.addEventListener('DOMContentLoaded', function () {
  checkAuthState();

  var form = document.getElementById('loginForm');
  var alertBox = document.getElementById('authAlert');

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var username = document.getElementById('username').value.trim();
      var password = document.getElementById('password').value;

      if (username.toLowerCase() === VALID_USERNAME && password === VALID_PASSWORD) {
        localStorage.setItem('authUser', VALID_USERNAME);
        localStorage.setItem('user', JSON.stringify({ username: VALID_USERNAME, name: 'Hrutwika' }));

        if (alertBox) {
          alertBox.className = 'auth-alert success';
          alertBox.textContent = 'Login successful! Redirecting to store...';
        }

        setTimeout(function () {
          window.location.replace('index.html');
        }, 700);
      } else if (alertBox) {
        alertBox.className = 'auth-alert error';
        alertBox.textContent = 'Invalid ID or Password. (Use ID: hrutwika, Password: hello123)';
      }
    });
  }
});

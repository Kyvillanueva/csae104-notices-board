// Front-end checks for the register and log in pages (Lab 4).
// No accounts exist yet, so nothing is stored or sent anywhere.
(function () {
  "use strict";

  var form = document.querySelector("form[data-auth]");
  if (!form) return;

  var kind = form.getAttribute("data-auth");
  var status = document.getElementById("auth-status");
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function show(message, ok) {
    status.textContent = message;
    status.className = "form-status " + (ok ? "is-ok" : "is-error");
  }

  function fail(message, field) {
    show(message, false);
    if (field) field.focus();
  }

  var toggle = document.getElementById("show-password");
  if (toggle) {
    toggle.addEventListener("change", function () {
      var type = toggle.checked ? "text" : "password";
      form.querySelectorAll("input[name='password'], input[name='confirm']").forEach(function (input) {
        input.type = type;
      });
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var els = form.elements;
    var email = els.email.value.trim();
    var password = els.password.value;

    if (kind === "register") {
      if (els.name.value.trim().length < 2) {
        return fail("Enter your full name.", els.name);
      }
      if (!emailPattern.test(email)) {
        return fail("Enter a valid email address.", els.email);
      }
      if (password.length < 8) {
        return fail("Use at least 8 characters for the password.", els.password);
      }
      if (password !== els.confirm.value) {
        return fail("The two passwords do not match.", els.confirm);
      }
      show("Account details look good. Taking you to the log in page.", true);
      setTimeout(function () {
        window.location.href = "login.html";
      }, 1200);
      return;
    }

    if (!emailPattern.test(email)) {
      return fail("Enter a valid email address.", els.email);
    }
    if (!password) {
      return fail("Enter your password.", els.password);
    }
    show("Welcome back. Opening the notices.", true);
    setTimeout(function () {
      window.location.href = "week4.html";
    }, 900);
  });
})();

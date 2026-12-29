(function () {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  let button = document.querySelector('.menu-toggle');
  if (button) {
    // page wale purane click code ko hata deta hai, taaki double toggle na ho
    const fresh = button.cloneNode(true);
    button.replaceWith(fresh);
    button = fresh;
  } else {
    button = document.createElement('button');
    button.className = 'menu-toggle';
    button.textContent = '☰';
    const main = document.querySelector('.main-content');
    (main.querySelector('.topbar, header') || main).prepend(button);
  }
  button.type = 'button';
  button.setAttribute('aria-label', 'Menu');

  const phone = window.matchMedia('(max-width: 800px)');
  button.addEventListener('click', function (e) {
    e.stopPropagation();
    if (phone.matches) sidebar.classList.toggle('show');
    else document.body.classList.toggle('menu-closed');
  });

  // phone par menu ke bahar tap karne se band
  document.addEventListener('click', function (e) {
    if (!sidebar.contains(e.target)) sidebar.classList.remove('show');
  });
})();
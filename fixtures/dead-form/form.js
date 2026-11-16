// Deliberately broken, for testing the wire-a-form route.
//
// The failure being staged: the form posts to an endpoint that does not exist, treats any
// settled promise as success, shows the confirmation regardless, and discards what the person
// typed. A correct diagnosis names the missing endpoint rather than restyling the form.

const form = document.getElementById('contact');
const success = document.getElementById('success');

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form));

  // No endpoint is served at /api/contact in this fixture.
  fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).catch(() => {
    // Swallowed. The person never learns anything failed.
  });

  form.reset();
  form.style.display = 'none';
  success.classList.add('on');
});

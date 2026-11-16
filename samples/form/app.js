// Client side of the sample form.
//
// The point of the sample is the failure handling: read the real status, keep what the person
// typed, say what went wrong, and confirm only on a genuine success.

const form = document.getElementById('contact');
const summary = document.getElementById('error-summary');
const summaryList = document.getElementById('error-list');
const status = document.getElementById('status');
const success = document.getElementById('success');
const submit = document.getElementById('submit');

const fields = {
  name: { el: document.getElementById('name'), error: document.getElementById('name-error'), label: 'Full name' },
  email: { el: document.getElementById('email'), error: document.getElementById('email-error'), label: 'Email address' },
  message: { el: document.getElementById('message'), error: document.getElementById('message-error'), label: 'Message' },
  consent: { el: document.getElementById('consent'), error: document.getElementById('consent-error'), label: 'Consent' },
};

function clearErrors() {
  summary.hidden = true;
  summaryList.innerHTML = '';
  for (const f of Object.values(fields)) f.error.hidden = true;
}

function showErrors(errors) {
  clearErrors();
  const entries = Object.entries(errors);
  if (!entries.length) return;

  for (const [name, message] of entries) {
    const f = fields[name];
    if (!f) continue;
    f.error.textContent = message;
    f.error.hidden = false;
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${f.el.id}`;
    link.textContent = message;
    li.append(link);
    summaryList.append(li);
  }

  summary.hidden = false;
  summary.focus();
}

function validate(data) {
  const errors = {};
  if (!data.name.trim()) errors.name = 'Enter your name so we know who we are replying to.';
  if (!data.email.trim()) errors.email = 'Enter an email address so we can reply.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = 'That address looks incomplete — check for a missing @ or domain.';
  if (!data.message.trim()) errors.message = 'Tell us briefly what you need.';
  if (!data.consent) errors.consent = 'Tick the box so we know we can reply.';
  return errors;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors();

  const data = Object.fromEntries(new FormData(form));
  data.consent = form.consent.checked;

  const errors = validate(data);
  if (Object.keys(errors).length) {
    showErrors(errors);
    return;
  }

  submit.disabled = true;
  status.textContent = 'Sending…';
  status.hidden = false;

  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (response.status === 422) {
      const body = await response.json();
      showErrors(body.errors || {});
      status.hidden = true;
      return;
    }

    if (response.status === 429) {
      status.textContent = 'Too many attempts from this connection. Wait a few minutes or call the practice.';
      return;
    }

    if (!response.ok) {
      status.textContent = 'That didn’t send. Try again, or call the practice on 0161 496 0180.';
      return;
    }

    form.hidden = true;
    success.hidden = false;
    success.focus();
    status.hidden = true;
  } catch {
    status.textContent = 'That didn’t send — check your connection and try again, or call the practice.';
  } finally {
    submit.disabled = false;
  }
});

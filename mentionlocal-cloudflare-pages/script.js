const form = document.querySelector('#lead-form');
const statusBox = document.querySelector('#form-status');
const submitButton = form?.querySelector('button[type="submit"]');
const buttonLabel = submitButton?.querySelector('.button-label');
const buttonLoading = submitButton?.querySelector('.button-loading');

document.querySelector('#year').textContent = new Date().getFullYear();

const messages = {
  name: 'Please enter your name.',
  email: 'Please enter a valid email address.',
  website: 'Please enter a full website address, including https://',
  'business-type': 'Please choose your business type.'
};

function setFieldError(field, message = '') {
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  const error = document.querySelector(`#${field.id}-error`);
  if (error) error.textContent = message;
}

function validateField(field) {
  if (!field.validity.valid) {
    setFieldError(field, messages[field.id] || 'Please check this field.');
    return false;
  }
  setFieldError(field);
  return true;
}

form?.querySelectorAll('input[required], select[required]').forEach((field) => {
  if (field.type === 'checkbox') return;
  field.addEventListener('blur', () => validateField(field));
  field.addEventListener('change', () => validateField(field));
});

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  statusBox.textContent = '';
  statusBox.className = 'form-status';

  const requiredFields = [...form.querySelectorAll('input[required]:not([type="checkbox"]), select[required]')];
  const fieldsValid = requiredFields.map(validateField).every(Boolean);
  const consent = form.querySelector('input[name="consent"]');

  if (!fieldsValid || !consent.checked) {
    statusBox.textContent = consent.checked ? 'Please correct the highlighted fields.' : 'Please confirm that we may contact you about this request.';
    statusBox.classList.add('error');
    (form.querySelector('[aria-invalid="true"]') || consent).focus();
    return;
  }

  submitButton.disabled = true;
  buttonLabel.hidden = true;
  buttonLoading.hidden = false;
  const payload = Object.fromEntries(new FormData(form).entries());

  try {
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('Request failed');
    form.reset();
    requiredFields.forEach((field) => setFieldError(field));
    statusBox.textContent = 'Thanks—your request is in. We’ll review the website and reply by email.';
    statusBox.classList.add('success');
  } catch {
    statusBox.innerHTML = 'The form is not connected yet. Please email <a href="mailto:hello@mentionlocal.com">hello@mentionlocal.com</a> instead.';
    statusBox.classList.add('error');
  } finally {
    submitButton.disabled = false;
    buttonLabel.hidden = false;
    buttonLoading.hidden = true;
  }
});

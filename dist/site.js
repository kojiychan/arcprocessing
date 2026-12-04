const form = document.querySelector('#inquiry');
const statusText = document.querySelector('#form-status');
const button = form.querySelector('button');
const details = form.elements.details;

for (const link of document.querySelectorAll('[data-topic]')) {
  link.addEventListener('click', () => {
    if (link.dataset.topic === 'Custom scope') {
      form.querySelector('details').open = true;
      details.placeholder = 'Which parts of the file would you like us to handle?';
    }
  });
}

for (const link of document.querySelectorAll('[data-plan]')) {
  link.addEventListener('click', () => {
    form.querySelector('details').open = true;
    if (!details.value.trim()) details.value = `Interested in ${link.dataset.plan}.`;
  });
}

let requestId = crypto.randomUUID();
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = 'Sending…';
  statusText.textContent = '';
  const data = new FormData(form);
  data.set('requestId', requestId);
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(data))
    });
    if (!response.ok) throw new Error('Unable to save');
    const result = await response.json();
    form.reset();
    requestId = crypto.randomUUID();
    form.hidden = true;
    const receipt = document.querySelector('#received');
    receipt.hidden = false;
    receipt.querySelector('p').textContent = result.message;
    receipt.focus();
  } catch {
    statusText.textContent = 'We couldn’t confirm your request. Try again, or email team@arcprocessing.com. Your entries are still here.';
  } finally {
    button.disabled = false;
    button.textContent = 'Check availability';
  }
});

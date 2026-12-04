const form = document.querySelector('#inquiry');
document.querySelectorAll('[data-topic]').forEach(link => {
  link.addEventListener('click', () => { form.elements.Service.value = link.dataset.topic; });
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const subject = 'ARC Processing inquiry — ' + data.get('Service');
  const body = Array.from(data, ([label, value]) => label + ': ' + value).join('\n\n');
  window.location.href = 'mailto:kchan@arc-mortgage.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  form.querySelector('.result').textContent = 'Send the draft in your email app. You can also call Koji at (925) 872-8234.';
});

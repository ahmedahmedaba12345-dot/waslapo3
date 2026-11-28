const form = document.getElementById('bookForm');
const wanted = Number(new URLSearchParams(location.search).get('id'));

form.problem.append(...t('problems').map((text, i) => new Option(text, words.en.problems[i])));

// Do not allow a date in the past
const now = new Date();
form.date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

api('api/places.php').then((places) => {
  places.filter((p) => p.type === 'repair').forEach((p) =>
    form.place_id.append(new Option(p.name[lang], p.id, p.id === wanted, p.id === wanted)));
}).catch(() => form.querySelector('.message').textContent = t('error'));

handleForm(form, 'api/bookings.php', (r) => t('saved') + r.id);

Object.keys(icons).forEach((type) => {
  const card = link('', type === 'winch' ? 'tow.html' : `places.html?type=${type}`, 'card');
  card.append(el('div', 'icon', icons[type]), el('h3', '', t(type)));
  document.getElementById('categories').append(card);
});

api('api/places.php').then((places) => {
  places.sort((a, b) => rating(b) - rating(a)).slice(0, 3)
    .forEach((p) => document.getElementById('top').append(placeCard(p)));
}).catch(() => document.getElementById('top').textContent = t('error'));

const id = Number(new URLSearchParams(location.search).get('id'));
const $ = (x) => document.getElementById(x);
const map = createMap($('map'));
const form = $('reviewForm');

function render(place) {
  $('info').replaceChildren(placeCard(place, distanceKm(map.user(), place)));
  $('reviews').replaceChildren(...place.reviews.map((r) => {
    const card = el('div', 'card');
    card.append(el('strong', '', r.name), el('p', 'rating', '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars)), el('p', '', r.comment));
    return card;
  }));
}

api('api/places.php').then((places) => {
  const place = places.find((p) => p.id === id);
  if (!place) { $('info').textContent = t('notFound'); form.hidden = true; return; }
  render(place);
  map.show([place]);
  map.select(place);
  $('directions').href = directionsUrl(place);
  if (place.type === 'repair') $('bookLink').href = `booking.html?id=${id}`;
  else $('bookLink').hidden = true;
}).catch(() => $('info').textContent = t('error'));

form.place_id.value = id;
form.place_id.defaultValue = id;   // keep the id after form.reset()
handleForm(form, 'api/reviews.php', () => t('thanks'));

// After saving a review, load the data again to show it
form.addEventListener('saved', async () => {
  const places = await api('api/places.php');
  render(places.find((p) => p.id === id));
});

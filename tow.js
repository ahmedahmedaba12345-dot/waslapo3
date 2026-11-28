const $ = (x) => document.getElementById(x);
const form = $('towForm');
const choose = (truck) => { form.truck_id.value = truck.id; map.select(truck); };
const map = createMap($('map'), (truck) => form.truck_id.value = truck.id);
let trucks = [];

function render() {
  trucks.sort((a, b) => distanceKm(map.user(), a) - distanceKm(map.user(), b));
  map.show(trucks);
  form.truck_id.replaceChildren(...trucks.map((p) => new Option(p.name[lang], p.id)));
  $('trucks').replaceChildren(...trucks.map((p) => {
    const card = placeCard(p, distanceKm(map.user(), p));
    const button = el('button', 'btn outline', t('choose'));
    button.onclick = () => choose(p);
    card.querySelector('.actions').append(button);
    return card;
  }));
  if (trucks.length) choose(trucks[0]);   // the nearest one by default
}

$('gps').onclick = () => map.locate((spot, message) => {
  $('status').textContent = t(message);
  // Only fill the field with a real location, never with the demo spot
  if (message === 'gpsOk') form.location.value = `${spot.lat.toFixed(5)}, ${spot.lng.toFixed(5)}`;
  render();
});

api('api/places.php').then((places) => { trucks = places.filter((p) => p.type === 'winch'); render(); })
  .catch(() => $('status').textContent = t('error'));

handleForm(form, 'api/tow.php', (r) => t('saved') + r.id);
form.addEventListener('saved', render);

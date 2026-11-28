const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
let allPlaces = [], visible = [];
let type = icons[params.get('type')] ? params.get('type') : 'all';
$('q').value = params.get('q') || '';

const map = createMap($('map'), (place) => highlight(place));

function highlight(place) {
  map.select(place);
  document.querySelectorAll('#list .card').forEach((c) => c.classList.toggle('selected', c.dataset.id == place.id));
  $('status').textContent = `${t('selected')}: ${place.name[lang]} (${distanceKm(map.user(), place).toFixed(1)} ${t('km')})`;
}

// Filter by type and search text, then sort by distance
function render() {
  const query = $('q').value.trim().toLowerCase();
  visible = allPlaces
    .filter((p) => type === 'all' || p.type === type)
    .filter((p) => `${p.name.ar} ${p.name.en} ${words.ar[p.type]} ${words.en[p.type]}`.toLowerCase().includes(query))
    .sort((a, b) => distanceKm(map.user(), a) - distanceKm(map.user(), b));

  $('list').replaceChildren(...visible.map((p) => {
    const card = placeCard(p, distanceKm(map.user(), p));
    card.dataset.id = p.id;
    const show = el('button', 'btn outline', t('onMap'));
    show.onclick = () => highlight(p);
    card.querySelector('.actions').append(show);
    return card;
  }));
  if (!visible.length) $('list').append(el('p', 'muted', t('noResults')));
  map.show(visible);
}

['all', ...Object.keys(icons)].forEach((key) => {
  const chip = el('button', 'chip' + (key === type ? ' active' : ''), t(key));
  chip.onclick = () => {
    type = key;
    document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
    render();
  };
  $('filters').append(chip);
});

const goNearest = () => { if (visible.length) highlight(nearestPlace(map.user(), visible)); };
$('searchForm').onsubmit = (e) => { e.preventDefault(); render(); };
$('q').oninput = render;
$('nearest').onclick = goNearest;
$('gps').onclick = () => map.locate((spot, message) => { render(); $('status').textContent = t(message); });

api('api/places.php').then((data) => {
  allPlaces = data;
  render();
  if (params.has('nearest')) goNearest();
}).catch(() => $('status').textContent = t('error'));

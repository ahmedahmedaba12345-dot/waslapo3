// A simple interactive map drawn with SVG
const WIDTH = 800, HEIGHT = 560;
const AREA = { north:30.075, south:30.015, west:31.205, east:31.275 };  // map borders
const DEMO_SPOT = { lat:30.043, lng:31.236 };

// 1) Convert latitude/longitude to x/y on the drawing
function toXY({ lat, lng }) {
  return {
    x: (lng - AREA.west) / (AREA.east - AREA.west) * WIDTH,
    y: (AREA.north - lat) / (AREA.north - AREA.south) * HEIGHT
  };
}

// 2) Real distance in km between two points (Haversine formula)
function distanceKm(a, b) {
  const rad = (d) => d * Math.PI / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// 3) The closest place to a point
const nearestPlace = (from, list) =>
  [...list].sort((a, b) => distanceKm(from, a) - distanceKm(from, b))[0];

function svg(tag, attributes, parent) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const key in attributes) node.setAttribute(key, attributes[key]);
  if (parent) parent.appendChild(node);
  return node;
}

function createMap(container, onSelect) {
  container.className = 'map-box';
  const root = svg('svg', { viewBox:`0 0 ${WIDTH} ${HEIGHT}` }, container);
  for (let x = 40; x < WIDTH; x += 100) svg('line', { x1:x, y1:0, x2:x, y2:HEIGHT, class:'street' }, root);
  for (let y = 40; y < HEIGHT; y += 90) svg('line', { x1:0, y1:y, x2:WIDTH, y2:y, class:'street' }, root);
  const route = svg('polyline', { class:'route', points:'' }, root);
  const pins = svg('g', {}, root);
  const me = svg('circle', { r:11, class:'me' }, root);
  let user = DEMO_SPOT, target = null, places = [];

  function draw() {
    pins.replaceChildren();
    places.forEach((p) => {
      const { x, y } = toXY(p);
      const pin = svg('g', { class:'pin' + (target && target.id === p.id ? ' selected' : ''), transform:`translate(${x},${y})` }, pins);
      svg('circle', { r:19 }, pin);
      svg('text', {}, pin).textContent = icons[p.type];
      svg('title', {}, pin).textContent = p.name[lang];
      pin.addEventListener('click', () => { map.select(p); if (onSelect) onSelect(p); });
    });
    const start = toXY(user);
    me.setAttribute('cx', start.x);
    me.setAttribute('cy', start.y);
    // The route is a simple drawing: move sideways, then up or down
    if (target) {
      const end = toXY(target);
      route.setAttribute('points', `${start.x},${start.y} ${end.x},${start.y} ${end.x},${end.y}`);
    } else route.setAttribute('points', '');
  }

  // 4) Zoom by changing the viewBox
  let zoom = 1;
  const buttons = el('div', 'zoom');
  [['+', 0.25], ['−', -0.25]].forEach(([label, step]) => {
    const b = el('button', '', label);
    b.type = 'button';
    b.onclick = () => {
      zoom = Math.min(2, Math.max(1, zoom + step));
      const w = WIDTH / zoom, h = HEIGHT / zoom;
      root.setAttribute('viewBox', `${(WIDTH - w) / 2} ${(HEIGHT - h) / 2} ${w} ${h}`);
    };
    buttons.append(b);
  });
  container.append(buttons);

  // 5) Ask the browser for the real GPS location
  function locate(done) {
    const finish = (spot, message) => { user = spot; draw(); done(spot, message); };
    if (!navigator.geolocation) return finish(DEMO_SPOT, 'gpsFail');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const spot = { lat:coords.latitude, lng:coords.longitude };
        const inside = spot.lat <= AREA.north && spot.lat >= AREA.south && spot.lng >= AREA.west && spot.lng <= AREA.east;
        finish(inside ? spot : DEMO_SPOT, inside ? 'gpsOk' : 'gpsFar');
      },
      () => finish(DEMO_SPOT, 'gpsFail'),
      { timeout:8000 }
    );
  }

  const map = {
    show(list) { places = list; if (target && !list.some((p) => p.id === target.id)) target = null; draw(); },
    select(place) { target = place; draw(); },
    user: () => user,
    locate
  };
  draw();
  return map;
}

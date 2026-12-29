const rowSelect = document.getElementById('row-select');
const columnSelect = document.getElementById('column-select');
const table = document.getElementById('myTable');
const resultDiv = document.getElementById('result');

const diagram = {
  boom: document.getElementById('crane-boom'),
  boomShadow: document.getElementById('crane-boom-shadow'),
  boomDetail: document.getElementById('crane-boom-detail'),
  cable: document.getElementById('crane-cable'),
  hook: document.getElementById('crane-hook'),
  load: document.getElementById('crane-load'),
  distanceLine: document.getElementById('distance-line'),
  leftTick: document.getElementById('distance-tick-left'),
  rightTick: document.getElementById('distance-tick-right'),
  distanceLabel: document.getElementById('distance-label'),
  distanceLabelBg: document.getElementById('distance-label-bg'),
  craneSize: document.getElementById('crane-size-label'),
  loadLabel: document.getElementById('load-label'),
  note: document.getElementById('crane-visual-note')
};

function updateCraneDiagram(loadTonnes, distanceMetres, craneName) {
  // Pozycja końca wysięgnika jest skalowana wyłącznie dla czytelności schematu.
  // Nie jest to obliczenie rzeczywistej geometrii ani udźwigu żurawia.
  const reachRatio = (distanceMetres - 5) / (54 - 5);
  const endX = 300 + reachRatio * 205;
  const endY = 76 - reachRatio * 18;
  const boomPath = `M153 153 L${endX} ${endY}`;
  const cableBottom = 190;

  diagram.boom.setAttribute('d', boomPath);
  diagram.boomShadow.setAttribute('d', boomPath);
  diagram.boomDetail.setAttribute('d', `M160 148 L${endX - 7} ${endY + 5}`);
  diagram.cable.setAttribute('d', `M${endX} ${endY} V${cableBottom}`);
  diagram.hook.setAttribute('d', `M${endX - 8} ${cableBottom} q8 14 16 0`);
  diagram.load.setAttribute('transform', `translate(${endX - 430} 0)`);
  diagram.distanceLine.setAttribute('d', `M153 280 H${endX}`);
  diagram.leftTick.setAttribute('d', 'M153 264 V289');
  diagram.rightTick.setAttribute('d', `M${endX} 264 V289`);
  const labelX = Math.max(205, Math.min(375, (153 + endX) / 2));
  diagram.distanceLabel.setAttribute('x', labelX);
  diagram.distanceLabelBg.setAttribute('x', labelX - 55);
  diagram.distanceLabel.textContent = `Odległość: ${distanceMetres} m`;
  diagram.craneSize.textContent = craneName;
  diagram.loadLabel.textContent = `${loadTonnes} t`;
  diagram.note.textContent = `Wybrano ${loadTonnes} t przy odległości ${distanceMetres} m. Schemat jest poglądowy: nie przedstawia rzeczywistej długości wysięgnika, wysokości podnoszenia ani konfiguracji konkretnego żurawia.`;
}

function searchTable() {
  const row = Number.parseInt(rowSelect.value, 10);
  const col = Number.parseInt(columnSelect.value, 10);
  const loadTonnes = row;
  const distanceMetres = Number.parseInt(columnSelect.options[columnSelect.selectedIndex].text, 10);
  const cell = table.rows[row]?.cells[col];

  if (!cell) {
    resultDiv.textContent = 'Nie znaleziono danych dla wybranego zakresu.';
    return;
  }

  const craneName = cell.textContent.trim();
  resultDiv.textContent = craneName === '-' ? 'Brak wartości w tabeli dla tego zakresu' : `Żuraw min: ${craneName}`;
  updateCraneDiagram(loadTonnes, distanceMetres, craneName === '-' ? 'Brak danych' : craneName);
}

rowSelect.addEventListener('change', searchTable);
columnSelect.addEventListener('change', searchTable);
searchTable();


// Pola umieszczone na zdjęciu synchronizują się z istniejącą tabelą.
const photoLoad = document.getElementById('photo-load');
const photoRadius = document.getElementById('photo-radius');
const availableDistances = Array.from(columnSelect.options).map(option => Number.parseInt(option.text, 10));
const photoBoom = {
  shadow: document.getElementById('photo-boom-shadow'),
  boom: document.getElementById('photo-boom'),
  highlight: document.getElementById('photo-boom-highlight'),
  cable: document.getElementById('photo-boom-cable'),
  hook: document.getElementById('photo-boom-hook'),
  distance: document.getElementById('photo-distance-line'),
  label: document.getElementById('photo-distance-label')
};
function updatePhotoBoom(radius) {
  // Efekt jest ilustracją: kąt i długość są umowną animacją, nie geometrią producenta.
  const ratio = (radius - 5) / (54 - 5);
  const angle = (50 - ratio * 38) * Math.PI / 180;
  const length = 255 + ratio * 205;
  const x1 = 240, y1 = 245;
  const x2 = x1 + Math.cos(angle) * length;
  const y2 = y1 - Math.sin(angle) * length;
  const path = `M${x1} ${y1} L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  photoBoom.shadow.setAttribute('d', path);
  photoBoom.boom.setAttribute('d', path);
  photoBoom.highlight.setAttribute('d', `M${x1 + 5} ${y1 - 6} L${(x2 - 5).toFixed(1)} ${(y2 + 5).toFixed(1)}`);
  const cableBottom = Math.min(258, y2 + 105);
  photoBoom.cable.setAttribute('d', `M${x2.toFixed(1)} ${y2.toFixed(1)} V${cableBottom.toFixed(1)}`);
  photoBoom.hook.setAttribute('d', `M${(x2 - 7).toFixed(1)} ${cableBottom.toFixed(1)} q7 14 14 0`);
  photoBoom.distance.setAttribute('d', `M240 300 H${x2.toFixed(1)}`);
  const labelX = Math.max(300, Math.min(590, (240 + x2) / 2));
  photoBoom.label.setAttribute('x', labelX.toFixed(1));
  photoBoom.label.textContent = `Promień: ${radius} m`;
}
function syncPhotoInputs() {
  const load = Math.max(1, Math.min(40, Number.parseInt(photoLoad.value, 10) || 1));
  const parsedRadius = Number.parseFloat(photoRadius.value);
  const radius = Math.max(5, Math.min(54, Number.isFinite(parsedRadius) ? parsedRadius : 5));
  const nearestDistance = availableDistances.reduce((best, value) =>
    Math.abs(value - radius) < Math.abs(best - radius) ? value : best, availableDistances[0]);
  photoLoad.value = String(load);
  photoRadius.value = String(radius);
  updatePhotoBoom(radius);
  rowSelect.value = String(load);
  const matchingOption = Array.from(columnSelect.options).find(option => Number.parseInt(option.text, 10) === nearestDistance);
  if (matchingOption) columnSelect.value = matchingOption.value;
  searchTable();
}
photoLoad.addEventListener('input', syncPhotoInputs);
photoRadius.addEventListener('input', syncPhotoInputs);
syncPhotoInputs();

// Przyciski demonstracyjne w sekcji „Jak działa dobór żurawia?”.
document.querySelectorAll('.demo-preset').forEach(button => {
  button.addEventListener('click', () => {
    photoLoad.value = button.dataset.load;
    photoRadius.value = button.dataset.radius;
    syncPhotoInputs();
    document.querySelector('.photo-input-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

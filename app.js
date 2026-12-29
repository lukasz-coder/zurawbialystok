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

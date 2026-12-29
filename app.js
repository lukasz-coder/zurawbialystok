'use strict';

const rowSelect = document.getElementById('row-select');
const columnSelect = document.getElementById('column-select');
const table = document.getElementById('myTable');
const resultDiv = document.getElementById('result');

function searchTable() {
  if (!rowSelect || !columnSelect || !table || !resultDiv) return;

  const row = Number.parseInt(rowSelect.value, 10);
  const col = Number.parseInt(columnSelect.value, 10);
  const selectedWeight = rowSelect.options[rowSelect.selectedIndex]?.text ?? '';
  const selectedDistance = columnSelect.options[columnSelect.selectedIndex]?.text ?? '';
  const dataRow = table.tBodies[0]?.rows[row - 1];
  const cell = dataRow?.cells[col];

  if (!Number.isInteger(row) || !Number.isInteger(col) || !cell) {
    resultDiv.textContent = 'Nie znaleziono danych dla wybranego zakresu.';
    return;
  }

  const crane = cell.textContent.trim();
  if (!crane || crane === '-') {
    resultDiv.textContent = `Brak wskazania w tabeli dla ${selectedWeight} przy ${selectedDistance}.`;
    return;
  }

  resultDiv.textContent = `Orientacyjnie: żuraw ${crane} · ładunek ${selectedWeight} · odległość ${selectedDistance}`;
}

rowSelect?.addEventListener('change', searchTable);
columnSelect?.addEventListener('change', searchTable);
searchTable();


// Pola na rysunku PRO sterują istniejącymi selektorami i tabelą.
const drawingWeight = document.getElementById('drawing-weight');
const drawingDistance = document.getElementById('drawing-distance');
const supportedDistances = [5,6,7,8,9,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46,48,50,52,54];

function syncDrawingInputs() {
  if (!drawingWeight || !drawingDistance || !rowSelect || !columnSelect) return;
  const weight = Number(drawingWeight.value);
  const distance = Number(drawingDistance.value);

  if (!Number.isFinite(weight) || weight < 1 || weight > 40 ||
      !Number.isFinite(distance) || distance < 5 || distance > 54) {
    resultDiv.textContent = 'Wpisz wagę 1–40 t oraz odległość 5–54 m.';
    return;
  }

  rowSelect.value = String(Math.round(weight));
  const nearestDistance = supportedDistances.reduce((best, current) =>
    Math.abs(current - distance) < Math.abs(best - distance) ? current : best
  , supportedDistances[0]);
  const distanceIndex = supportedDistances.indexOf(nearestDistance) + 1;
  columnSelect.value = String(distanceIndex);
  searchTable();

  if (nearestDistance !== distance) {
    resultDiv.textContent += ` (w tabeli użyto najbliższej wartości: ${nearestDistance} m)`;
  }
}

drawingWeight?.addEventListener('input', syncDrawingInputs);
drawingDistance?.addEventListener('input', syncDrawingInputs);
syncDrawingInputs();

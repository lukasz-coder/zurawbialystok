'use strict';

const rowSelect = document.getElementById('row-select');
const columnSelect = document.getElementById('column-select');
const table = document.getElementById('myTable');
const resultDiv = document.getElementById('result');
const weightOnImage = document.getElementById('weight-on-image');
const distanceOnImage = document.getElementById('distance-on-image');
const distanceValues = [5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54];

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

function syncFromImage() {
  const weight = Math.min(40, Math.max(1, Number(weightOnImage.value) || 1));
  const distance = Math.min(54, Math.max(5, Number(distanceOnImage.value) || 5));
  weightOnImage.value = String(weight);
  distanceOnImage.value = String(distance);
  rowSelect.value = String(weight);
  let nearestIndex = 0;
  distanceValues.forEach((value, index) => {
    if (Math.abs(value - distance) < Math.abs(distanceValues[nearestIndex] - distance)) nearestIndex = index;
  });
  columnSelect.value = String(nearestIndex + 1);
  distanceOnImage.value = String(distanceValues[nearestIndex]);
  searchTable();
}

function syncFromSelects() {
  weightOnImage.value = rowSelect.value;
  distanceOnImage.value = String(distanceValues[Number(columnSelect.value) - 1] || 5);
  searchTable();
}

rowSelect?.addEventListener('change', syncFromSelects);
columnSelect?.addEventListener('change', syncFromSelects);
weightOnImage?.addEventListener('change', syncFromImage);
distanceOnImage?.addEventListener('change', syncFromImage);
syncFromImage();

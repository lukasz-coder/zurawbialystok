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

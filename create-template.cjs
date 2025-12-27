
const XLSX = require('xlsx');

const worksheet = XLSX.utils.json_to_sheet([
  { Name: '', Price: '', Category: '', 'Food Type': '' },
]);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Menu Items');

XLSX.writeFile(workbook, 'public/menu-template.xlsx');

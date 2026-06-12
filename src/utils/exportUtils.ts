import { Business } from '../types';
import * as XLSX from 'xlsx';

function businessToRow(b: Business) {
  return {
    Name: b.name || '',
    Phone: b.phone || '',
    Website: b.website || '',
    Email: b.email || '',
    Address: b.address || '',
    City: b.city || '',
    State: b.state || '',
    Country: b.country || '',
    'Postal Code': b.postalCode || '',
    Rating: b.rating ?? '',
    'Review Count': b.reviewCount ?? '',
    Category: b.category || '',
    'Google Maps URL': b.googleMapsUrl || '',
    Latitude: b.latitude ?? '',
    Longitude: b.longitude ?? '',
    'Lead Score': b.leadScore ?? '',
    'Business Status': b.businessStatus || '',
    'Facebook': b.socialMedia?.facebook || '',
    'Instagram': b.socialMedia?.instagram || '',
    'Twitter': b.socialMedia?.twitter || '',
  };
}

export function exportToCSV(businesses: Business[], filename = 'leads'): void {
  const rows = businesses.map(businessToRow);
  if (rows.length === 0) return;

  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map(row =>
      headers.map(h => {
        const val = String((row as Record<string, unknown>)[h] ?? '');
        const escaped = val.replace(/"/g, '""');
        return `"${escaped}"`;
      }).join(',')
    ),
  ];

  const csvContent = csvLines.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportToExcel(businesses: Business[], filename = 'leads'): void {
  const rows = businesses.map(businessToRow);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');
  XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportToJSON(businesses: Business[], filename = 'leads'): void {
  const json = JSON.stringify(businesses, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportToGoogleSheets(businesses: Business[]): void {
  // Generate CSV and open Google Sheets import URL
  exportToCSV(businesses, 'leads_for_sheets');
  setTimeout(() => {
    window.open('https://sheets.google.com/create', '_blank');
  }, 500);
}

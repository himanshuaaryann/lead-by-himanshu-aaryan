import { Business } from '../types';
import { exportToCSV, exportToExcel, exportToJSON, exportToGoogleSheets } from '../utils/exportUtils';
import { Download, FileText, Table, FileJson, ExternalLink, CheckCircle } from 'lucide-react';
import { useState } from 'react';

interface Props {
  businesses: Business[];
  filteredCount: number;
  onExport: (format: string) => void;
}

export default function ExportPanel({ businesses, filteredCount, onExport }: Props) {
  const [lastExport, setLastExport] = useState<string | null>(null);

  const handleExport = (format: string) => {
    const filename = `leadfinder_${new Date().toISOString().slice(0, 10)}`;
    switch (format) {
      case 'csv': exportToCSV(businesses, filename); break;
      case 'excel': exportToExcel(businesses, filename); break;
      case 'json': exportToJSON(businesses, filename); break;
      case 'sheets': exportToGoogleSheets(businesses); break;
    }
    setLastExport(format);
    onExport(format);
    setTimeout(() => setLastExport(null), 3000);
  };

  const exportFormats = [
    { id: 'csv', label: 'CSV File', desc: 'Compatible with Excel, Google Sheets, CRM', icon: <FileText className="w-5 h-5" />, color: 'green' },
    { id: 'excel', label: 'Excel (.xlsx)', desc: 'Formatted spreadsheet with all data', icon: <Table className="w-5 h-5" />, color: 'emerald' },
    { id: 'json', label: 'JSON', desc: 'Raw data for developers & API integrations', icon: <FileJson className="w-5 h-5" />, color: 'blue' },
    { id: 'sheets', label: 'Google Sheets', desc: 'Export CSV then import to Sheets', icon: <ExternalLink className="w-5 h-5" />, color: 'orange' },
  ];

  return (
    <div className="bg-gray-900/80 border border-gray-700/60 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-1">
        <Download className="w-4 h-4 text-blue-400" />
        <span className="text-white font-semibold">Export Leads</span>
      </div>
      <p className="text-gray-500 text-xs mb-4">
        {filteredCount.toLocaleString()} businesses ready to export
      </p>
      <div className="space-y-2">
        {exportFormats.map(fmt => (
          <button
            key={fmt.id}
            onClick={() => handleExport(fmt.id)}
            disabled={businesses.length === 0}
            className="w-full flex items-center gap-3 px-4 py-3 bg-gray-800/60 border border-gray-700 hover:border-blue-500/40 hover:bg-gray-800 rounded-xl transition-all text-left disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span className="text-blue-400">{fmt.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="text-gray-200 text-sm font-medium">{fmt.label}</div>
              <div className="text-gray-500 text-xs">{fmt.desc}</div>
            </div>
            {lastExport === fmt.id ? (
              <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
            ) : (
              <Download className="w-4 h-4 text-gray-600 flex-shrink-0" />
            )}
          </button>
        ))}
      </div>
      <div className="mt-4 bg-gray-800/40 rounded-xl p-3">
        <div className="text-gray-500 text-xs font-medium mb-2">Included Fields:</div>
        <div className="flex flex-wrap gap-1">
          {['Name', 'Phone', 'Website', 'Email', 'Address', 'City', 'Country', 'Rating', 'Reviews', 'Maps URL', 'Lead Score'].map(f => (
            <span key={f} className="px-2 py-0.5 bg-gray-700/60 text-gray-400 text-xs rounded-md">{f}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

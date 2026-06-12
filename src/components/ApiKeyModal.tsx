import { useState } from 'react';
import { Key, ExternalLink, Shield, X, AlertCircle, CheckCircle } from 'lucide-react';

interface Props {
  onSave: (key: string) => void;
  onClose?: () => void;
  existingKey?: string;
}

export default function ApiKeyModal({ onSave, onClose, existingKey }: Props) {
  const [key, setKey] = useState(existingKey || '');
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    if (key.trim()) {
      onSave(key.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <Key className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-white font-bold text-lg">Google Places API Key</h2>
              <p className="text-gray-400 text-sm">Required to fetch real business data</p>
            </div>
          </div>
          {onClose && (
            <button onClick={onClose} className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Info Alert */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-300">
                <p className="font-medium mb-1">Real Data Only</p>
                <p className="text-blue-400">This app fetches 100% real business data from Google Places API. No mock or fake data is ever shown.</p>
              </div>
            </div>
          </div>

          {/* API Key Input */}
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Your API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={key}
                onChange={e => setKey(e.target.value)}
                placeholder="AIza..."
                className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 pr-20 font-mono text-sm"
                onKeyDown={e => e.key === 'Enter' && handleSave()}
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs font-medium px-2 py-1 bg-gray-700 rounded-md transition-colors"
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {/* Security Note */}
          <div className="flex items-start gap-3 bg-gray-800/50 rounded-xl p-4">
            <Shield className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
            <p className="text-gray-400 text-xs leading-relaxed">
              Your API key is stored locally in your browser only and is never sent to any third-party server. All API calls go directly from your browser to Google's servers.
            </p>
          </div>

          {/* Setup Steps */}
          <div className="space-y-3">
            <p className="text-gray-300 text-sm font-medium">How to get an API key:</p>
            <div className="space-y-2">
              {[
                'Go to Google Cloud Console',
                'Create a project or select existing',
                'Enable "Places API (New)"',
                'Create credentials → API Key',
                'Paste the key above',
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-400 text-xs font-bold">{i + 1}</span>
                  </div>
                  <span className="text-gray-400 text-sm">{step}</span>
                </div>
              ))}
            </div>
            <a
              href="https://console.cloud.google.com/apis/credentials"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm transition-colors mt-2"
            >
              <ExternalLink className="w-4 h-4" />
              Open Google Cloud Console
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700 flex gap-3">
          {onClose && (
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!key.trim()}
            className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            Save & Continue
          </button>
        </div>
      </div>
    </div>
  );
}

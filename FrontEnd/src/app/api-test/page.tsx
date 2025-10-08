'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export default function ApiTestPage() {
  const [response, setResponse] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const testApiConnection = async () => {
    setLoading(true);
    setError('');
    setResponse('');
    
    try {
      // Test connection to backend health endpoint
      const res = await axios.get('http://localhost:3000/api/v1/health');
      setResponse(JSON.stringify(res.data, null, 2));
    } catch (err) {
      setError(`Failed to connect to backend: ${err}`);
      console.error('API Test Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-4">API Connection Test</h1>
        
        <div className="mb-6">
          <button
            onClick={testApiConnection}
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Test API Connection'}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            <strong>Error:</strong> {error}
          </div>
        )}

        {response && (
          <div className="mb-4">
            <h2 className="text-xl font-semibold mb-2">Response:</h2>
            <pre className="bg-gray-100 p-4 rounded overflow-x-auto">
              {response}
            </pre>
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-2">Connection Details</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Frontend running on: <code className="bg-gray-200 px-1 rounded">http://localhost:3001</code></li>
            <li>Backend API endpoint: <code className="bg-gray-200 px-1 rounded">http://localhost:3000/api/v1</code></li>
            <li>Testing health endpoint: <code className="bg-gray-200 px-1 rounded">http://localhost:3000/api/v1/health</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
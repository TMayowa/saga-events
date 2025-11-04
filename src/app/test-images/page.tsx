'use client';
import { useEffect, useState } from 'react';

export default function TestImages() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/events?city=Oslo')
      .then(res => res.json())
      .then(data => {
        console.log('API Response:', data);
        setEvents(data.events || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <h1 className="text-3xl font-bold text-white mb-8">🖼️ Image Debug Page</h1>
      
      <div className="space-y-6">
        {events.map((event, index) => (
          <div key={event.id} className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-white mb-2">
              {index + 1}. {event.title}
            </h2>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Raw imageUrls value:</p>
                <pre className="text-green-400 bg-gray-900 p-2 rounded mt-1 overflow-x-auto">
                  {JSON.stringify(event.imageUrls, null, 2)}
                </pre>
              </div>
              
              <div>
                <p className="text-gray-400">Type:</p>
                <pre className="text-yellow-400 bg-gray-900 p-2 rounded mt-1">
                  {typeof event.imageUrls}
                </pre>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-gray-400 mb-2">Rendered Image:</p>
              <img 
                src={typeof event.imageUrls === 'string' ? event.imageUrls.split(',')[0] : event.imageUrls?.[0]}
                alt={event.title}
                className="w-full max-w-md h-48 object-cover rounded"
                onLoad={() => console.log(`✅ Image loaded: ${event.title}`)}
                onError={(e) => {
                  console.error(`❌ Image failed: ${event.title}`);
                  console.error('Error:', e);
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

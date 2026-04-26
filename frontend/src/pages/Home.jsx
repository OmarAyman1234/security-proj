import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const Home = () => {
  const [quotes, setQuotes] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/quotes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (response.ok) {
        setQuotes(data);
      } else {
        setError(data.message || 'Failed to load quotes');
      }
    } catch (err) {
      setError('Network error loading quotes');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      
      <div className="p-8 max-w-6xl mx-auto w-full flex-grow">
        
        <div className="mb-6 border-b pb-2">
          <h2 className="text-2xl font-bold text-gray-800">Inspirational Quotes</h2>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-200">
            {error}
          </div>
        )}

        {quotes.length === 0 && !error ? (
          <div className="text-center p-8 text-gray-500 italic bg-white rounded-lg shadow-sm border border-gray-100">
            No quotes available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quotes.map((quote) => (
              <div 
                key={quote._id} 
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="flex-grow">
                  <svg className="w-8 h-8 text-gray-300 mb-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>
                  <p className="text-gray-800 text-lg italic leading-relaxed mb-4">
                    "{quote.text}"
                  </p>
                </div>
                
                <div className="border-t border-gray-100 pt-4 mt-4">
                  <div className="font-bold text-gray-900">- {quote.author}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    Added by: <span className="font-semibold">{quote.addedBy?.username || 'Unknown'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;

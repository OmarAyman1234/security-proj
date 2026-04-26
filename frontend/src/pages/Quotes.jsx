import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const Quotes = () => {
  const [quotes, setQuotes] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  
  // Form state
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentQuoteId, setCurrentQuoteId] = useState(null);
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');

  useEffect(() => {
    fetchMyQuotes();
  }, []);

  const fetchMyQuotes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/quotes/my-quotes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (response.ok) {
        setQuotes(data);
      } else {
        setError(data.message || 'Failed to load your quotes');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `${API_URL}/quotes/${currentQuoteId}` : `${API_URL}/quotes`;

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ text, author })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(isEditing ? 'Quote updated successfully' : 'Quote added successfully');
        resetForm();
        fetchMyQuotes();
      } else {
        setError(data.message || 'Failed to save quote');
      }
    } catch (err) {
      setError('Network error saving quote');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this quote?')) return;
    
    setError('');
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/quotes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        setMessage('Quote deleted successfully');
        fetchMyQuotes();
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to delete quote');
      }
    } catch (err) {
      setError('Network error deleting quote');
    }
  };

  const handleEditClick = (quote) => {
    setIsEditing(true);
    setCurrentQuoteId(quote._id);
    setText(quote.text);
    setAuthor(quote.author);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setShowForm(false);
    setIsEditing(false);
    setCurrentQuoteId(null);
    setText('');
    setAuthor('');
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">My Quotes Management</h1>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-blue-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-blue-700 shadow-md transition-colors"
        >
          + Add New Quote
        </button>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-200">{error}</div>}
      {message && <div className="bg-green-50 text-green-700 p-4 rounded-lg mb-6 border border-green-200">{message}</div>}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 mb-8">
          <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Quote' : 'Create New Quote'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Quote Text</label>
              <textarea
                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                value={text}
                onChange={(e) => setText(e.target.value)}
                required
                placeholder="Enter the quote here..."
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Author</label>
              <input
                type="text"
                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
                placeholder="e.g. Albert Einstein"
              />
            </div>
            <div className="flex gap-4 pt-2">
              <button
                type="submit"
                className="bg-green-600 text-white py-2 px-6 rounded-lg font-bold hover:bg-green-700 transition"
              >
                {isEditing ? 'Save Changes' : 'Submit Quote'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-300 text-gray-700 py-2 px-6 rounded-lg font-bold hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quotes List */}
      <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">Your Published Quotes</h2>
      {quotes.length === 0 && !error ? (
        <div className="text-center p-8 text-gray-500 italic bg-white rounded-lg shadow-sm border border-gray-200">
          You haven't added any quotes yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {quotes.map((quote) => (
            <div key={quote._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition">
              <div className="flex-grow">
                <p className="text-gray-800 text-lg italic leading-relaxed mb-4">
                  "{quote.text}"
                </p>
                <div className="font-bold text-gray-900 mb-4">- {quote.author}</div>
              </div>
              <div className="border-t border-gray-100 pt-4 flex gap-3 justify-end mt-auto">
                <button
                  onClick={() => handleEditClick(quote)}
                  className="bg-blue-100 text-blue-700 hover:bg-blue-200 py-1.5 px-4 rounded font-semibold transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(quote._id)}
                  className="bg-red-100 text-red-700 hover:bg-red-200 py-1.5 px-4 rounded font-semibold transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Quotes;
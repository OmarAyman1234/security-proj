import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const Profile = () => {
  const [username, setUsername] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (response.ok) {
        setUsername(data.username || '');
        setCurrentRole(data.role?.role_name || '');
      } else {
        setError(data.message || 'Failed to load profile');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!window.confirm('Are you sure you want to save these changes?')) return;

    setError('');
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/me`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ username }),
      });
      const data = await response.json();

      if (response.ok) {
        setMessage('Profile updated successfully');
        setUsername(data.user?.username || username);
      } else {
        setError(data.message || 'Failed to update profile');
      }
    } catch (err) {
      setError('Network error while updating profile');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center pt-16 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-8 text-center text-white relative">
          <div className="mx-auto w-24 h-24 bg-white text-blue-600 rounded-full flex items-center justify-center text-4xl font-bold shadow-lg mb-4 border-4 border-blue-50">
            {username ? username.charAt(0).toUpperCase() : '?'}
          </div>
          <h1 className="text-2xl font-bold">My Profile</h1>
          <p className="text-blue-100 mt-1 text-sm">Manage your account details</p>
        </div>

        {/* Profile Form */}
        <div className="p-8">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 mb-6 rounded text-sm shadow-sm flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
              {error}
            </div>
          )}
          {message && (
            <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-3 mb-6 rounded text-sm shadow-sm flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
              {message}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            
            {/* Username Input First */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Username</label>
              <input
                type="text"
                className="w-full border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50 hover:bg-white"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={4}
                placeholder="Enter your username"
              />
            </div>

            {/* Read-only Role Below */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Role (Read-only)</label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full border border-gray-200 px-4 py-3 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed select-none"
                  value={currentRole}
                  disabled
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                  </svg>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-300 font-bold transition-all"
              >
                Save Changes
              </button>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;

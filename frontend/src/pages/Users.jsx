import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [modifiedRoles, setModifiedRoles] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      
      if (response.ok) {
        setUsers(data);
        setModifiedRoles({});
      } else {
        setError(data.message || 'Failed to fetch users');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const fetchRoles = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/roles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setRoles(data);
      }
    } catch (err) {
      console.error('Failed to fetch roles', err);
    }
  };

  const handleRoleChange = (userId, newRoleId) => {
    setModifiedRoles(prev => ({ ...prev, [userId]: newRoleId }));
  };

  const handleSaveChanges = async () => {
    if (!window.confirm('Are you sure you want to save the modified roles?')) return;
    
    setError('');
    setMessage('');
    
    try {
      const token = localStorage.getItem('token');
      const updatePromises = Object.entries(modifiedRoles).map(([userId, newRoleId]) => 
        fetch(`${API_URL}/users/${userId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}` 
          },
          body: JSON.stringify({ roleId: newRoleId })
        })
      );

      const responses = await Promise.all(updatePromises);
      const failed = responses.filter(r => !r.ok);

      if (failed.length > 0) {
        setError('Some role updates failed. Please refresh and try again.');
      } else {
        setMessage('User roles updated successfully');
      }
      
      fetchUsers(); // Refresh data to reset state and clear modifiedRoles
    } catch (err) {
      setError('Network error updating roles');
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (response.ok) {
        setMessage('User deleted successfully');
        fetchUsers(); // Refresh
      } else {
        const data = await response.json();
        setError(data.message || 'Failed to delete user');
      }
    } catch (err) {
      setError('Network error deleting user');
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Users</h1>
        <button
          onClick={handleSaveChanges}
          disabled={Object.keys(modifiedRoles).length === 0}
          className={`py-2 px-6 rounded font-semibold transition-colors ${
            Object.keys(modifiedRoles).length > 0 
              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Save Changes
        </button>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 shadow-sm">{error}</div>}
      {message && <div className="bg-green-100 text-green-700 p-3 rounded mb-4 shadow-sm">{message}</div>}
      
      <div className="bg-white shadow-md rounded my-6 overflow-x-auto border border-gray-200">
        <table className="min-w-full w-full table-auto">
          <thead>
            <tr className="bg-gray-100 text-gray-600 uppercase text-sm leading-normal border-b">
              <th className="py-3 px-6 text-left">Username</th>
              <th className="py-3 px-6 text-left">Role</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {users.map((user) => {
              const isAdmin = user.role && user.role.role_name.toLowerCase() === 'admin';
              
              // Use modified role if it exists, otherwise fall back to the actual saved role
              const currentRoleVal = modifiedRoles[user._id] || (user.role ? user.role._id : '');
              const isModified = Object.keys(modifiedRoles).includes(user._id);

              return (
                <tr key={user._id} className={`border-b border-gray-200 hover:bg-gray-50 ${isModified ? 'bg-yellow-50 hover:bg-yellow-100' : ''}`}>
                  <td className="py-3 px-6 text-left whitespace-nowrap">
                    <span className="font-medium text-gray-800">{user.username}</span>
                    {isModified && <span className="ml-2 text-xs text-orange-600 font-semibold">(Modified)</span>}
                  </td>
                  <td className="py-3 px-6 text-left">
                    <select
                      value={currentRoleVal}
                      onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      disabled={isAdmin}
                      className={`border rounded p-2 focus:ring-2 focus:ring-blue-400 focus:outline-none ${isAdmin ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white shadow-sm'}`}
                    >
                      {roles.map(role => (
                        <option key={role._id} value={role._id}>
                          {role.role_name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-6 text-center">
                    <button
                      onClick={() => handleDelete(user._id)}
                      disabled={isAdmin}
                      className={`py-1.5 px-4 rounded text-white shadow-sm transition-colors ${
                        isAdmin 
                          ? 'bg-gray-300 cursor-not-allowed text-gray-500' 
                          : 'bg-red-500 hover:bg-red-600'
                      }`}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {users.length === 0 && !error && (
          <div className="p-8 text-center text-gray-500">No users found or loading...</div>
        )}
      </div>
    </div>
  );
};

export default Users;

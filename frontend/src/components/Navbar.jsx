import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const Navbar = () => {
    const { token, logout, isAuthenticated } = useAuth(); 
    const [menus, setMenus] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        if (!token) return;
        const fetchMenus = async () => {
            try {
                const response = await fetch(`${API_URL}/roleMenus/authorized-menus`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    console.log("Fetched menus:", data);
                    setMenus(data);
                }
            } catch (err) {
                console.error('Failed to fetch menus', err);
            }
        }
        fetchMenus();
    }, [token]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-blue-600 text-white p-4 flex justify-between items-center">
        <div className="text-xl font-bold">
            <Link to="/">Quote Kingdom</Link>
        </div>
        <div>
            {menus.map((menu) => (
                <Link key={menu._id} to={menu.menu_url || '#'} className="mr-4 hover:underline">
                    {menu.menu_name}
                </Link>
            ))}
            {localStorage.getItem('token') && (
            <button onClick={handleLogout} className="bg-red-500 px-3 py-1 rounded hover:bg-red-600 ml-4 font-semibold">
                Logout
            </button>
            )}
        </div>
        </nav>
    );
};

export default Navbar;

import { Link, useNavigate } from 'react-router-dom';

function Navbar({ user, handleLogout }) {
  const navigate = useNavigate();

  const onLogout = () => {
    handleLogout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm mb-6">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
        
        {/* Top row on mobile: Logo and Logout */}
        <div className="flex justify-between items-center w-full md:w-auto">
          <h1 className="text-2xl font-extrabold text-blue-600 tracking-tight cursor-pointer" onClick={() => navigate('/')}>
            🍲 Food Share
          </h1>
          <div className="flex items-center gap-3 md:hidden">
            <button onClick={onLogout} className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg font-semibold text-sm">
              Logout
            </button>
          </div>
        </div>

        {/* Middle row on mobile: Links */}
        <div className="flex gap-4 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 justify-center">
          <Link to="/" className="text-gray-600 hover:text-blue-600 font-medium whitespace-nowrap">Feed</Link>
          <Link to="/post" className="text-gray-600 hover:text-blue-600 font-medium whitespace-nowrap">Post Food</Link>
          <Link to="/my-activity" className="text-gray-600 hover:text-blue-600 font-medium whitespace-nowrap">My Activity</Link>
        </div>
        
        {/* Desktop right side: User and Logout */}
        <div className="hidden md:flex items-center gap-4">
          <span className="text-sm text-gray-500">Hello, <strong>{user?.name?.split(' ')[0]}</strong></span>
          <button onClick={onLogout} className="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg font-semibold transition-colors">
            Logout
          </button>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
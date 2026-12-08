import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

function Auth({ onLogin }) {
  const [isLoginView, setIsLoginView] = useState(true);
  const [authForm, setAuthForm] = useState({ name: '', phone: '', password: '', area: '' });
  const [error, setError] = useState('');

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLoginView) {
        const res = await axios.post('https://food-share-api-7wae.onrender.com/api/auth/login', {
          phone: authForm.phone,
          password: authForm.password
        });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        onLogin(res.data.token, res.data.user);
        toast.success(`Welcome back!`);
      } else {
        await axios.post('https://food-share-api-7wae.onrender.com/api/auth/register', authForm);
        toast.success("Registration successful! Please log in.");
        setIsLoginView(true);
        setAuthForm({ ...authForm, password: '' }); 
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Authentication failed.";
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 w-full max-w-md">
        <h1 className="text-3xl font-extrabold text-center text-blue-600 mb-6 tracking-tight">🍲 Food Share</h1>
        <h2 className="text-xl font-bold text-gray-800 text-center mb-6">{isLoginView ? 'Welcome Back' : 'Create an Account'}</h2>
        
        {error && <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm text-center font-medium">{error}</p>}
        
        <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
          {!isLoginView && (
            <input type="text" placeholder="Full Name" required className="p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" onChange={e => setAuthForm({...authForm, name: e.target.value})} />
          )}
          <input type="text" placeholder="Phone Number" required className="p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" value={authForm.phone} onChange={e => setAuthForm({...authForm, phone: e.target.value})} />
          <input type="password" placeholder="Password" required className="p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} />
          
          {!isLoginView && (
            <input type="text" placeholder="Area / Pincode" required className="p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" onChange={e => setAuthForm({...authForm, area: e.target.value})} />
          )}
          
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-bold transition-colors shadow-sm mt-2">
            {isLoginView ? 'Login' : 'Create Account'}
          </button>
        </form>
        
        <p className="text-center mt-6 text-sm text-gray-600 cursor-pointer hover:text-blue-600 font-medium" onClick={() => setIsLoginView(!isLoginView)}>
          {isLoginView ? "Don't have an account? Register" : "Already have an account? Login"}
        </p>
      </div>
    </div>
  );
}

export default Auth;
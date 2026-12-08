import { useState, useEffect } from 'react';
import axios from 'axios';

function MyActivity({ token }) {
  const [myPosts, setMyPosts] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActivity = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [postsRes, claimsRes] = await Promise.all([
        axios.get('https://food-share-api-7wae.onrender.com/api/my-posts', { headers }),
        axios.get('https://food-share-api-7wae.onrender.com/api/my-claims', { headers })
      ]);
      setMyPosts(postsRes.data);
      setMyClaims(claimsRes.data);
    } catch (err) {
      console.error("Failed to fetch activity", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity();
  }, [token]);

  const handleComplete = async (postId) => {
    if (!window.confirm("Are you sure you want to mark this food as picked up?")) return;
    try {
      await axios.put(`https://food-share-api-7wae.onrender.com/api/posts/${postId}/complete`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchActivity(); // Refresh the list
    } catch (err) {
          alert("Error: " + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post permanently?")) return;
    try {
      await axios.delete(`https://food-share-api-7wae.onrender.com/api/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchActivity(); // Refresh the list
    } catch (err) {
      alert("Failed to delete post.");
    }
  };

  if (loading) return <p className="text-center mt-10 font-bold text-blue-600">Loading activity...</p>;

  return (
    <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8">
      
      {/* LEFT COLUMN: My Posts */}
      <div className="flex-1">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Food I Posted</h2>
        {myPosts.length === 0 ? (
          <p className="text-gray-500">You haven't posted any food yet.</p>
        ) : (
          <div className="grid gap-4">
            {myPosts.map(post => (
              <div key={post.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-lg text-gray-800">{post.food_description}</h3>
                <p className="text-sm text-gray-600 mt-1"><strong>Area:</strong> {post.area}</p>
                
                <div className="mt-2 flex justify-between items-center text-sm">
                  <span className={`px-2 py-1 rounded-md font-semibold ${
                    post.status === 'active' ? 'bg-blue-100 text-blue-700' : 
                    post.status === 'completed' ? 'bg-purple-100 text-purple-700' : 
                    'bg-gray-100 text-gray-600'
                  }`}>
                    Status: {post.status.toUpperCase()}
                  </span>
                  <span className="font-bold text-green-600">
                    {post.available_quantity} / {post.total_quantity} remaining
                  </span>
                </div>

                {/* Action Buttons for Posted Food */}
                <div className="mt-4 flex gap-2 border-t pt-3">
                  {post.status === 'active' && (
                    <button 
                      onClick={() => handleComplete(post.id)}
                      className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors"
                    >
                      ✅ Mark as Picked Up
                    </button>
                  )}
                  <button 
                    onClick={() => handleDelete(post.id)}
                    className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ml-auto"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: My Claims */}
      <div className="flex-1">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Food I Claimed</h2>
        {myClaims.length === 0 ? (
          <p className="text-gray-500">You haven't claimed any food yet.</p>
        ) : (
          <div className="grid gap-4">
            {myClaims.map(claim => (
              <div key={claim.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 border-l-4 border-l-green-500">
                <h3 className="font-bold text-lg text-gray-800">{claim.food_description}</h3>
                <p className="text-sm text-gray-600 mt-1"><strong>Portions claimed:</strong> {claim.people_count}</p>
                <p className="text-sm text-gray-600"><strong>Pickup Area:</strong> {claim.area}</p>
                <p className="text-sm text-gray-600"><strong>Poster Contact:</strong> {claim.poster_contact}</p>
                <p className="text-xs text-gray-400 mt-2">Claimed on: {new Date(claim.claimed_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

export default MyActivity;
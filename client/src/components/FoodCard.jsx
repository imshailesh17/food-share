import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

function FoodCard({ post, token, userLocation, onClaimSuccess }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [peopleCount, setPeopleCount] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
  };

  const distance = userLocation && post.latitude && post.longitude
    ? calculateDistance(userLocation.lat, userLocation.lng, post.latitude, post.longitude)
    : null;

  const handleClaim = async () => {
    if (peopleCount <= 0) return toast.error("Please enter a valid number.");
    
    setIsSubmitting(true);
    try {
      await axios.post(
        `https://food-share-api-7wae.onrender.com/api/posts/${post.id}/claim`, 
        { people_count: parseInt(peopleCount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onClaimSuccess();
      setIsModalOpen(false);
      toast.success("Claim successful! Please check your Activity tab. 🎉");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to claim food.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatPickupTime = (dateString) => {
    if (!dateString) return "Any time";
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
        {post.image_url ? (
          <img src={post.image_url} alt={post.food_description} className="w-full h-48 object-cover" />
        ) : (
          <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">No Image Provided</div>
        )}

        <div className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">{post.food_description}</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-semibold text-gray-800">Available:</span> 
                <span className={`ml-2 px-2 py-0.5 rounded-full ${post.available_quantity > 0 ? 'bg-green-100 text-green-700 font-bold' : 'bg-red-100 text-red-700 font-bold'}`}>
                  {post.available_quantity} / {post.total_quantity}
                </span>
              </p>
              
              <div className="flex items-center gap-2">
                <p><span className="font-semibold text-gray-800">Area:</span> {post.area}</p>
                {distance && (
                  <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md text-xs font-bold border border-blue-100">
                    📍 {distance} km away
                  </span>
                )}
              </div>

              <p><span className="font-semibold text-gray-800">Contact:</span> {post.contact}</p>
              {post.pickup_by && (
                <p className="text-red-500 font-medium mt-1">⏰ Pickup by: {formatPickupTime(post.pickup_by)}</p>
              )}
            </div>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            disabled={post.available_quantity === 0}
            className={`w-full sm:w-auto px-6 py-3 rounded-xl font-bold transition-all ${
              post.available_quantity === 0 
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
              : 'bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/30'
            }`}
          >
            {post.available_quantity === 0 ? 'Fully Claimed' : 'Claim Food'}
          </button>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-fade-in">
            <div className="bg-green-500 p-4 text-white">
              <h3 className="text-lg font-bold">Claim Food</h3>
              <p className="text-sm text-green-100">{post.food_description}</p>
            </div>
            
            <div className="p-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">How many people are you feeding?</label>
              <input 
                type="number" 
                min="1"
                max={post.available_quantity}
                value={peopleCount}
                onChange={(e) => setPeopleCount(e.target.value)}
                className="w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50 text-lg font-bold" 
              />
              <p className="text-xs text-gray-500 mt-2">Max available: {post.available_quantity}</p>
            </div>

            <div className="bg-gray-50 p-4 flex gap-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleClaim}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Claiming..." : "Confirm Claim"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default FoodCard;
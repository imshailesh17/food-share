import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

function PostForm({ token, onPostAdded }) {
  const [postForm, setPostForm] = useState({ 
    food_description: '', 
    total_quantity: '', 
    area: '',
    pickup_by: '' 
  });
  const [image, setImage] = useState(null);
  const [location, setLocation] = useState({ lat: null, lng: null });
  const [gettingLocation, setGettingLocation] = useState(false);

  const getLocation = () => {
    setGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setGettingLocation(false);
          toast.success("Location captured successfully!");
        },
        (error) => {
          toast.error("Unable to get location. Please allow location access.");
          setGettingLocation(false);
        }
      );
    } else {
      toast.error("Geolocation is not supported by this browser.");
      setGettingLocation(false);
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('food_description', postForm.food_description);
    formData.append('total_quantity', parseInt(postForm.total_quantity));
    formData.append('area', postForm.area);
    if (postForm.pickup_by) formData.append('pickup_by', postForm.pickup_by);
    if (location.lat) {
      formData.append('latitude', location.lat);
      formData.append('longitude', location.lng);
    }
    if (image) {
      formData.append('image', image);
    }

    try {
      await axios.post('https://food-share-api-7wae.onrender.com/api/posts', formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data' 
        }
      });
      toast.success("Food posted successfully! 🍕");
      setPostForm({ food_description: '', total_quantity: '', area: '', pickup_by: '' }); 
      setImage(null);
      setLocation({ lat: null, lng: null });
      onPostAdded(); 
    } catch (err) {
      toast.error("Failed to post food: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Post Surplus Food</h2>
      <form onSubmit={handlePostSubmit} className="flex flex-col gap-4">
        
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-gray-600 mb-1">Upload Food Image</label>
          <input 
            type="file" 
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])} 
            className="p-2 rounded-lg border border-gray-200 bg-gray-50 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" 
          />
        </div>

        <input 
          type="text" 
          placeholder="What food is it? (e.g. 50 plates of Biryani)" 
          value={postForm.food_description} 
          onChange={e => setPostForm({...postForm, food_description: e.target.value})} 
          required 
          className="p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" 
        />
        <div className="flex flex-col sm:flex-row gap-4">
          <input 
            type="number" 
            placeholder="How many people can it feed?" 
            value={postForm.total_quantity} 
            onChange={e => setPostForm({...postForm, total_quantity: e.target.value})} 
            required 
            className="flex-1 p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" 
          />
          <input 
            type="text" 
            placeholder="Area / Pincode" 
            value={postForm.area} 
            onChange={e => setPostForm({...postForm, area: e.target.value})} 
            required 
            className="flex-1 p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" 
          />
        </div>
        
        <div className="flex flex-col">
          <label className="text-sm font-semibold text-gray-600 mb-1">Pickup Deadline (Optional)</label>
          <input 
            type="datetime-local" 
            value={postForm.pickup_by} 
            onChange={e => setPostForm({...postForm, pickup_by: e.target.value})} 
            className="p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" 
          />
        </div>

        <div className="flex items-center gap-4 bg-blue-50 p-3 rounded-lg border border-blue-100">
          <button 
            type="button" 
            onClick={getLocation}
            disabled={gettingLocation}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition-colors"
          >
            {gettingLocation ? "Getting Location..." : "📍 Get Current GPS Location"}
          </button>
          <span className="text-sm font-medium text-blue-800">
            {location.lat ? "✅ Location Captured" : "Location not set"}
          </span>
        </div>

        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-bold transition-colors shadow-sm mt-2">
          Post Food
        </button>
      </form>
    </div>
  );
}

export default PostForm;
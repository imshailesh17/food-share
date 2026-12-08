import { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import FoodCard from '../components/FoodCard';

// Fix for default Leaflet marker icons in React
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

function Feed({ token }) {
  const [posts, setPosts] = useState([]);
  const [searchArea, setSearchArea] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);

  const fetchPosts = async (areaToSearch = '') => {
    try {
      const url = areaToSearch 
        ? `https://food-share-api-7wae.onrender.com/api/posts?area=${areaToSearch}` 
        : 'https://food-share-api-7wae.onrender.com/api/posts';
      const response = await axios.get(url);
      setPosts(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPosts(searchArea);
  };

  // MANUAL LOCATION BUTTON FUNCTION
  const handleGetLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log("SUCCESS! Real GPS:", position.coords);
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setIsLocating(false);
        },
        (error) => {
          console.error("GPS ERROR:", error.message);
          alert("Could not get location. Please check browser permissions. Error: " + error.message);
          setIsLocating(false);
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
      setIsLocating(false);
    }
  };

  const postsWithLocation = posts.filter(post => post.latitude && post.longitude);
  const defaultCenter = [20.5937, 78.9629];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Search & Location Bar */}
      <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 mb-4 flex flex-col sm:flex-row gap-2">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <input 
            type="text" 
            placeholder="Search by Area / Pincode..." 
            value={searchArea}
            onChange={(e) => setSearchArea(e.target.value)}
            className="flex-1 p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
          />
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold transition-colors">Search</button>
        </form>
        <button 
          onClick={handleGetLocation}
          disabled={isLocating}
          className={`px-6 py-3 rounded-lg font-bold transition-colors ${userLocation ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
        >
          {isLocating ? "Locating..." : userLocation ? "✅ Location Set" : "📍 Find My Location"}
        </button>
      </div>

      {/* View Toggle */}
      <div className="flex justify-between items-center mb-4 px-2">
        <h2 className="text-xl font-bold text-gray-800">{searchArea ? `Results in ${searchArea}` : 'Available Food'}</h2>
        <div className="flex bg-gray-200 p-1 rounded-lg">
          <button onClick={() => setViewMode('list')} className={`px-4 py-1 rounded-md text-sm font-bold transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}>List</button>
          <button onClick={() => setViewMode('map')} className={`px-4 py-1 rounded-md text-sm font-bold transition-colors ${viewMode === 'map' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}>Map</button>
        </div>
      </div>

      {/* LIST VIEW */}
      {viewMode === 'list' && (
        <>
          {posts.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
              <p className="text-gray-500 text-lg">No food available right now.</p>
            </div>
          ) : null}
          <div className="grid gap-4">
            {posts.map((post) => (
              <FoodCard 
                key={post.id} 
                post={post} 
                token={token} 
                userLocation={userLocation} 
                onClaimSuccess={() => fetchPosts(searchArea)} 
              />
            ))}
          </div>
        </>
      )}

      {/* MAP VIEW */}
      {viewMode === 'map' && (
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 h-[600px]">
          <MapContainer center={defaultCenter} zoom={5} style={{ height: '100%', width: '100%', borderRadius: '12px' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {postsWithLocation.map(post => (
              <Marker key={post.id} position={[post.latitude, post.longitude]}>
                <Popup>
                  <div className="font-sans">
                    <h3 className="font-bold text-lg">{post.food_description}</h3>
                    <p><strong>Available:</strong> {post.available_quantity} / {post.total_quantity}</p>
                    <p><strong>Area:</strong> {post.area}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
}

export default Feed;
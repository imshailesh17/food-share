import PostForm from '../components/PostForm';
import { useNavigate } from 'react-router-dom';

function PostFood({ token }) {
  const navigate = useNavigate();

  const handleSuccess = () => {
    // After posting, redirect to the feed
    navigate('/');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Post Surplus Food</h2>
      <PostForm token={token} onPostAdded={handleSuccess} />
    </div>
  );
}

export default PostFood;
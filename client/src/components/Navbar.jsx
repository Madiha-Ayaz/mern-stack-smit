import { useState, useEffect } from 'react';
import { Bell, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/apiService';

const Navbar = () => {
  const { user } = useAuth();
  const [motivation, setMotivation] = useState('');

  useEffect(() => {
    const fetchMotivation = async () => {
      try {
        const response = await profileService.getMotivation();
        setMotivation(response.data.message);
      } catch (error) {
        console.error('Failed to fetch motivation:', error);
      }
    };

    fetchMotivation();
  }, []);

  return (
    <header className="glass border-b border-white/10 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Search Bar */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search notes, quizzes..."
              className="w-full pl-11 pr-4 py-2 glass rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4 ml-6">
          {/* Motivational Message */}
          {motivation && (
            <div className="hidden md:flex items-center gap-2 px-4 py-2 glass rounded-lg">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-sm text-gray-300">{motivation}</span>
            </div>
          )}

          {/* Notifications */}
          <button className="relative p-2 glass rounded-lg hover:bg-white/10 transition-all">
            <Bell className="w-5 h-5 text-gray-400" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center">
            <span className="text-white font-semibold">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { LogOut, Sparkles, Heart, Droplet, Smile, User, Trophy, Coins, ShoppingBag } from 'lucide-react';
import { FleecyGallery } from '../components/FleecyGallery';
import { BreedingStation } from '../components/BreedingStation';
import { CommunityPanel } from '../components/CommunityPanel';
import { PropertyPanel } from '../components/PropertyPanel';
import { EggShop } from '../components/EggShop';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const Dashboard = () => {
  const { user, logout, refetchUser } = useAuth();
  const [activeView, setActiveView] = useState('gallery');
  const [fleecys, setFleecys] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFleecys();
  }, []);

  const loadFleecys = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/fleecys`, {
        withCredentials: true
      });
      setFleecys(data);
    } catch (error) {
      console.error('Error loading fleecys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBreedSuccess = async () => {
    await loadFleecys();
    await refetchUser();
  };

  const handleCareSuccess = async () => {
    await loadFleecys();
  };

  return (
    <div className="game-background min-h-screen">
      {/* Header */}
      <div className="glass-card border-b-2 border-sky-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="font-fredoka font-black text-3xl sm:text-4xl bg-gradient-to-r from-sky-500 to-pink-500 bg-clip-text text-transparent">
                Fleecys
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div data-testid="user-stats" className="flex items-center gap-4 bg-white rounded-full px-6 py-2 border-2 border-sky-200">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-sky-500" />
                  <span className="font-nunito font-bold text-slate-700">{user?.username}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="font-nunito font-bold text-slate-700">Lvl {user?.level}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-amber-500" />
                  <span className="font-nunito font-bold text-slate-700">{user?.taler}</span>
                </div>
              </div>

              <Button
                data-testid="logout-btn"
                onClick={logout}
                variant="outline"
                className="rounded-full border-2 border-sky-300 hover:bg-sky-50"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Navigation Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          <motion.button
            data-testid="nav-gallery-btn"
            onClick={() => setActiveView('gallery')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-3xl p-6 text-center transition-all border-2 ${
              activeView === 'gallery'
                ? 'bg-gradient-to-br from-sky-400 to-sky-500 text-white border-sky-500 shadow-xl'
                : 'glass-card hover:bg-white/95 text-slate-700'
            }`}
          >
            <Sparkles className="w-8 h-8 mx-auto mb-2" />
            <div className="font-fredoka font-bold">Meine Fleecys</div>
          </motion.button>

          <motion.button
            data-testid="nav-shop-btn"
            onClick={() => setActiveView('shop')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-3xl p-6 text-center transition-all border-2 ${
              activeView === 'shop'
                ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white border-amber-500 shadow-xl'
                : 'glass-card hover:bg-white/95 text-slate-700'
            }`}
          >
            <ShoppingBag className="w-8 h-8 mx-auto mb-2" />
            <div className="font-fredoka font-bold">Ei-Shop</div>
          </motion.button>

          <motion.button
            data-testid="nav-breed-btn"
            onClick={() => setActiveView('breed')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-3xl p-6 text-center transition-all border-2 ${
              activeView === 'breed'
                ? 'bg-gradient-to-br from-pink-400 to-pink-500 text-white border-pink-500 shadow-xl'
                : 'glass-card hover:bg-white/95 text-slate-700'
            }`}
          >
            <Heart className="w-8 h-8 mx-auto mb-2" />
            <div className="font-fredoka font-bold">Zuchtstation</div>
          </motion.button>

          <motion.button
            data-testid="nav-community-btn"
            onClick={() => setActiveView('community')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-3xl p-6 text-center transition-all border-2 ${
              activeView === 'community'
                ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 text-white border-yellow-500 shadow-xl'
                : 'glass-card hover:bg-white/95 text-slate-700'
            }`}
          >
            <User className="w-8 h-8 mx-auto mb-2" />
            <div className="font-fredoka font-bold">Community</div>
          </motion.button>

          <motion.button
            data-testid="nav-property-btn"
            onClick={() => setActiveView('property')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-3xl p-6 text-center transition-all border-2 ${
              activeView === 'property'
                ? 'bg-gradient-to-br from-green-400 to-green-500 text-white border-green-500 shadow-xl'
                : 'glass-card hover:bg-white/95 text-slate-700'
            }`}
          >
            <Trophy className="w-8 h-8 mx-auto mb-2" />
            <div className="font-fredoka font-bold">Grundbesitz</div>
          </motion.button>
        </div>

        {/* Active View Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeView === 'gallery' && (
              <FleecyGallery fleecys={fleecys} onCareSuccess={handleCareSuccess} loading={loading} />
            )}
            {activeView === 'shop' && (
              <EggShop user={user} onPurchase={handleBreedSuccess} />
            )}
            {activeView === 'breed' && (
              <BreedingStation fleecys={fleecys} onBreedSuccess={handleBreedSuccess} />
            )}
            {activeView === 'community' && <CommunityPanel />}
            {activeView === 'property' && <PropertyPanel />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
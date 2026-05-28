import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import {
  LogOut, Sparkles, Heart, User, Trophy, Coins, ShoppingBag,
  Home, ScrollText, Crown, Users, Mail, Egg, Store
} from 'lucide-react';
import { FleecyGallery } from '../components/FleecyGallery';
import { BreedingStation } from '../components/BreedingStation';
import { CommunityPanel } from '../components/CommunityPanel';
import { EggShop } from '../components/EggShop';
import { MeinHof } from '../components/MeinHof';
import { SchwarzesBrett } from '../components/SchwarzesBrett';
import { MeinProfil } from '../components/MeinProfil';
import { Premium } from '../components/Premium';
import { Avatar } from '../components/Avatar';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const MENU_ITEMS = [
  { id: 'hof', label: 'Mein Hof', icon: Home, color: 'text-green-600' },
  { id: 'gallery', label: 'Meine Fleecys', icon: Sparkles, color: 'text-sky-600' },
  { id: 'breed', label: 'Fleecy ❤ Fleecy', icon: Heart, color: 'text-pink-600' },
  { id: 'brutkasten', label: 'Brutkasten', icon: Egg, color: 'text-orange-600' },
  { id: 'shop', label: 'Fleecy-Shop', icon: ShoppingBag, color: 'text-amber-600' },
  { id: 'community', label: 'Dorf-Bewohner', icon: Users, color: 'text-purple-600' },
  { id: 'brett', label: 'Schwarzes Brett', icon: ScrollText, color: 'text-amber-700' },
  { id: 'profil', label: 'Mein Profil', icon: User, color: 'text-slate-600' },
];

export const Dashboard = () => {
  const { user, logout, refetchUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [activeView, setActiveView] = useState(searchParams.get('session_id') ? 'premium' : 'hof');
  const [fleecys, setFleecys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [property, setProperty] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [onlineCount] = useState(Math.floor(Math.random() * 15) + 5);

  useEffect(() => {
    loadFleecys();
    loadProperty();
    loadProfile();
  }, []);

  const loadFleecys = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/fleecys`, { withCredentials: true });
      setFleecys(data);
    } catch (error) {
      console.error('Error loading fleecys:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProperty = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/property`, { withCredentials: true });
      setProperty(data);
    } catch (error) {
      console.error('Error loading property:', error);
    }
  };

  const loadProfile = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/profile`, { withCredentials: true });
      setProfileData(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleRefresh = async () => {
    await Promise.all([loadFleecys(), loadProperty(), loadProfile(), refetchUser()]);
  };

  return (
    <div className="game-background min-h-screen">
      {/* Top Header Bar - Original Style */}
      <div className="bg-gradient-to-r from-amber-100 via-orange-100 to-pink-100 border-b-4 border-amber-300 shadow-md sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            {/* Logo & Online */}
            <div className="flex items-center gap-4">
              <h1 className="font-fredoka font-black text-3xl sm:text-4xl bg-gradient-to-r from-sky-500 via-pink-500 to-amber-500 bg-clip-text text-transparent">
                Fleecys
              </h1>
              <div data-testid="online-count" className="bg-white/80 backdrop-blur rounded-full px-3 py-1 border-2 border-green-300">
                <span className="font-nunito text-xs font-bold text-green-700">🟢 {onlineCount} online</span>
              </div>
            </div>

            {/* Stats Bar - Like Original */}
            <div className="flex items-center gap-2 flex-wrap">
              <div data-testid="stat-taler" className="bg-white rounded-2xl px-4 py-2 border-2 border-amber-300 flex items-center gap-2 shadow-sm">
                <Coins className="w-5 h-5 text-amber-500" />
                <span className="font-fredoka font-bold text-amber-700">{user?.taler}</span>
                <span className="font-nunito text-xs text-slate-500">Taler</span>
              </div>
              <div data-testid="stat-land" className="bg-white rounded-2xl px-4 py-2 border-2 border-green-300 flex items-center gap-2 shadow-sm">
                <Home className="w-5 h-5 text-green-500" />
                <span className="font-fredoka font-bold text-green-700">{property?.free_land || 0}</span>
                <span className="font-nunito text-xs text-slate-500">m² frei</span>
              </div>
              <div data-testid="stat-level" className="bg-white rounded-2xl px-4 py-2 border-2 border-yellow-300 flex items-center gap-2 shadow-sm">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <span className="font-fredoka font-bold text-yellow-700">Lvl {user?.level}</span>
              </div>
              <div data-testid="stat-fleecys" className="bg-white rounded-2xl px-4 py-2 border-2 border-pink-300 flex items-center gap-2 shadow-sm">
                <Sparkles className="w-5 h-5 text-pink-500" />
                <span className="font-fredoka font-bold text-pink-700">{fleecys.length}</span>
                <span className="font-nunito text-xs text-slate-500">Fleecys</span>
              </div>
            </div>

            {/* User & Logout */}
            <div className="flex items-center gap-3">
              <div className="bg-white rounded-full pl-2 pr-4 py-1 border-2 border-sky-300 flex items-center gap-2 shadow-sm">
                <Avatar
                  avatarPath={profileData?.avatar_path}
                  username={user?.username}
                  color={profileData?.favorite_color || '#0ea5e9'}
                  size="sm"
                />
                <span className="font-nunito font-bold text-slate-700">{user?.username}</span>
              </div>
              <Button
                data-testid="logout-btn"
                onClick={logout}
                variant="outline"
                size="sm"
                className="rounded-full border-2 border-red-300 hover:bg-red-50 text-red-600"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Sidebar + Content + Mini Gallery */}
      <div className="max-w-[1600px] mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_280px] gap-6">
          {/* Left Sidebar - Menu */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="bg-white/95 backdrop-blur rounded-3xl p-4 border-2 border-slate-200 shadow-lg">
              <div className="font-fredoka font-black text-lg text-slate-900 mb-3 px-2 flex items-center gap-2">
                <span>🏘️</span> Fleecy-Dorf
              </div>
              <nav className="space-y-1">
                {MENU_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      data-testid={`menu-${item.id}`}
                      onClick={() => setActiveView(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-nunito font-semibold text-left transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-sky-100 to-pink-100 text-slate-900 border-2 border-sky-300 shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100 border-2 border-transparent'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? item.color : 'text-slate-400'}`} />
                      <span className="text-sm">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Premium Button */}
              <div className="mt-4 pt-4 border-t-2 border-slate-100">
                <button
                  onClick={() => setActiveView('premium')}
                  className={`w-full rounded-2xl py-3 font-fredoka font-bold shadow-md hover:shadow-lg transition-all hover:scale-105 ${
                    activeView === 'premium'
                      ? 'bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500 text-white ring-4 ring-amber-300'
                      : 'bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 text-white'
                  }`}
                  data-testid="premium-btn"
                >
                  <Crown className="w-5 h-5 inline mr-2" />
                  Premium
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="min-h-[600px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeView === 'hof' && <MeinHof onRefresh={handleRefresh} />}
                {activeView === 'gallery' && (
                  <FleecyGallery fleecys={fleecys} onCareSuccess={handleRefresh} loading={loading} />
                )}
                {activeView === 'breed' && (
                  <BreedingStation fleecys={fleecys} onBreedSuccess={handleRefresh} />
                )}
                {activeView === 'brutkasten' && (
                  <EggShop user={user} onPurchase={handleRefresh} />
                )}
                {activeView === 'shop' && (
                  <EggShop user={user} onPurchase={handleRefresh} />
                )}
                {activeView === 'community' && <CommunityPanel />}
                {activeView === 'brett' && <SchwarzesBrett />}
                {activeView === 'profil' && <MeinProfil onUpdate={loadProfile} />}
                {activeView === 'premium' && <Premium onRefresh={handleRefresh} />}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Right Sidebar - Mini Fleecy Gallery */}
          <aside className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
            <div className="bg-white/95 backdrop-blur rounded-3xl p-4 border-2 border-slate-200 shadow-lg">
              <div className="font-fredoka font-black text-lg text-slate-900 mb-3 px-2 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-pink-500" />
                  Meine Fleecys
                </span>
                <span className="text-sm font-nunito text-slate-500">{fleecys.length}</span>
              </div>

              {fleecys.length === 0 ? (
                <div className="text-center py-8 text-slate-500 font-nunito text-sm">
                  Noch keine Fleecys
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 max-h-[600px] overflow-y-auto">
                  {fleecys.map((fleecy, idx) => (
                    <motion.button
                      key={fleecy.id || idx}
                      onClick={() => setActiveView('gallery')}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      data-testid={`mini-fleecy-${idx}`}
                      className="bg-gradient-to-br from-sky-50 to-pink-50 rounded-xl overflow-hidden border-2 border-slate-200 hover:border-sky-300 transition-all"
                    >
                      <div className="aspect-square">
                        <img src={fleecy.image_url} alt={fleecy.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-1.5">
                        <div className="font-nunito font-bold text-xs truncate text-slate-700 text-center">
                          {fleecy.name}
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

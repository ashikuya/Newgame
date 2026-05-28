import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Button } from './ui/button';
import { Home, Sprout, Warehouse, Fence, Footprints, TrendingUp, Coins } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const MeinHof = ({ onRefresh }) => {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProperty();
  }, []);

  const loadProperty = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/property`, { withCredentials: true });
      setProperty(data);
    } catch (err) {
      console.error('Error loading property:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (building) => {
    setUpgrading(building);
    setError('');
    try {
      await axios.post(
        `${API_URL}/api/property/upgrade`,
        { building },
        { withCredentials: true }
      );
      await loadProperty();
      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(err.response?.data?.detail || 'Ausbau fehlgeschlagen!');
    } finally {
      setUpgrading(null);
    }
  };

  if (loading || !property) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border-2 border-slate-200">
        <div className="font-fredoka text-2xl text-slate-700">Lädt Hof...</div>
      </div>
    );
  }

  const buildings = [
    { id: 'wiese', name: 'Wiese', icon: Sprout, color: 'from-green-400 to-green-500', level: property.wiese_level, cost: property.upgrade_costs.wiese * property.wiese_level },
    { id: 'scheune', name: 'Scheune', icon: Warehouse, color: 'from-amber-400 to-amber-500', level: property.scheune_level, cost: property.upgrade_costs.scheune * property.scheune_level },
    { id: 'zaun', name: 'Zaun', icon: Fence, color: 'from-orange-400 to-orange-500', level: property.zaun_level, cost: property.upgrade_costs.zaun * property.zaun_level },
    { id: 'weg', name: 'Weg', icon: Footprints, color: 'from-stone-400 to-stone-500', level: property.weg_level, cost: property.upgrade_costs.weg * property.weg_level },
  ];

  return (
    <div data-testid="mein-hof" className="space-y-6">
      {/* Hof Header */}
      <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-lg">
        <h2 className="font-fredoka font-black text-3xl text-slate-900 mb-4 flex items-center gap-3">
          <Home className="w-9 h-9 text-green-500" />
          Mein Hof
        </h2>
        
        {/* Hof-Bild */}
        <div className="relative w-full h-80 rounded-2xl overflow-hidden border-4 border-amber-200 mb-6 bg-gradient-to-b from-sky-300 via-sky-200 to-green-300">
          <div className="absolute inset-0 flex items-end justify-center pb-12">
            <div className="text-center">
              <div className="text-9xl mb-2">🏡</div>
              <div className="bg-white/80 backdrop-blur rounded-2xl px-6 py-2 inline-block">
                <div className="font-fredoka font-bold text-slate-700">
                  Willkommen auf deinem Hof, {property.owner}!
                </div>
              </div>
            </div>
          </div>
          {/* Floating clouds */}
          <div className="absolute top-4 left-8 text-5xl opacity-80">☁️</div>
          <div className="absolute top-10 right-16 text-4xl opacity-70">☁️</div>
          <div className="absolute top-20 left-1/3 text-3xl opacity-60">☁️</div>
          {/* Sun */}
          <div className="absolute top-4 right-8 text-6xl">☀️</div>
          {/* Grass and trees */}
          <div className="absolute bottom-0 left-0 w-full flex justify-around items-end pb-2">
            <div className="text-5xl">🌳</div>
            <div className="text-4xl">🌷</div>
            <div className="text-4xl">🌻</div>
            <div className="text-5xl">🌲</div>
          </div>
        </div>

        {/* Grundstück Info */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-sky-50 to-sky-100 rounded-2xl p-4 border-2 border-sky-200">
            <div className="font-nunito text-sm text-slate-600 mb-1">Grundstück</div>
            <div className="font-fredoka font-black text-2xl text-sky-700">{property.land_size} m²</div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-4 border-2 border-green-200">
            <div className="font-nunito text-sm text-slate-600 mb-1">Frei</div>
            <div className="font-fredoka font-black text-2xl text-green-700">{property.free_land} m²</div>
          </div>
          <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-2xl p-4 border-2 border-pink-200">
            <div className="font-nunito text-sm text-slate-600 mb-1">Fleecys</div>
            <div className="font-fredoka font-black text-2xl text-pink-700">{property.current_fleecys} / {property.fleecy_capacity}</div>
          </div>
        </div>
      </div>

      {/* Ausbau-Bereich */}
      <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-lg">
        <h3 className="font-fredoka font-black text-2xl text-slate-900 mb-4 flex items-center gap-3">
          <TrendingUp className="w-7 h-7 text-amber-500" />
          Hof ausbauen
        </h3>

        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-3 text-red-600 font-nunito text-sm mb-4">
            {error}
          </div>
        )}

        <div className="space-y-3">
          {buildings.map((building) => {
            const Icon = building.icon;
            return (
              <motion.div
                key={building.id}
                whileHover={{ scale: 1.01 }}
                className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-200"
                data-testid={`building-${building.id}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${building.color} flex items-center justify-center text-white shadow-md`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <div className="flex-1">
                      <div className="font-fredoka font-bold text-xl text-slate-900">{building.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="bg-amber-100 rounded-full px-3 py-0.5 border border-amber-300">
                          <span className="font-nunito text-xs font-bold text-amber-700">Level {building.level}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button
                    data-testid={`upgrade-${building.id}-btn`}
                    onClick={() => handleUpgrade(building.id)}
                    disabled={upgrading === building.id}
                    className="jelly-button bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-fredoka font-bold rounded-full px-6"
                  >
                    {upgrading === building.id ? 'Baut...' : (
                      <>
                        <Coins className="w-4 h-4 mr-1" />
                        {building.cost} +1
                      </>
                    )}
                  </Button>
                </div>
                {/* Level Progress Bar */}
                <div className="mt-3 h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${building.color} rounded-full transition-all`}
                    style={{ width: `${Math.min(100, building.level * 10)}%` }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-4 bg-amber-50 border-2 border-amber-200 rounded-2xl p-4">
          <p className="font-nunito text-sm text-amber-800">
            <strong>Tipp:</strong> Jeder Ausbau erhöht dein Grundstück um 25 m². So passen mehr Fleecys auf deinen Hof!
          </p>
        </div>
      </div>
    </div>
  );
};

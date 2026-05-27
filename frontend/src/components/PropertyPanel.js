import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Home, TrendingUp, Sparkles } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const PropertyPanel = () => {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProperty();
  }, []);

  const loadProperty = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/property`, {
        withCredentials: true
      });
      setProperty(data);
    } catch (error) {
      console.error('Error loading property:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center">
        <div className="font-fredoka text-2xl text-slate-700">Lädt Grundbesitz...</div>
      </div>
    );
  }

  return (
    <div data-testid="property-panel" className="glass-card rounded-3xl p-8">
      <h2 className="font-fredoka font-black text-4xl text-slate-900 mb-8 text-center flex items-center justify-center gap-3">
        <Home className="w-10 h-10 text-green-500" />
        Dein Grundbesitz
      </h2>

      {property && (
        <div className="grid md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-green-400 to-green-500 rounded-3xl p-8 text-white text-center"
          >
            <div className="text-5xl mb-4">🏞️</div>
            <div className="font-fredoka font-bold text-xl mb-2">Landgröße</div>
            <div className="font-fredoka font-black text-4xl">{property.land_size}</div>
            <div className="font-nunito text-sm opacity-90 mt-2">Parzellen</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-sky-400 to-sky-500 rounded-3xl p-8 text-white text-center"
          >
            <div className="text-5xl mb-4">🥚</div>
            <div className="font-fredoka font-bold text-xl mb-2">Fleecys</div>
            <div className="font-fredoka font-black text-4xl">{property.current_fleecys}</div>
            <div className="font-nunito text-sm opacity-90 mt-2">von {property.fleecy_capacity}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-pink-400 to-pink-500 rounded-3xl p-8 text-white text-center"
          >
            <div className="text-5xl mb-4">🏆</div>
            <div className="font-fredoka font-bold text-xl mb-2">Status</div>
            <div className="font-fredoka font-black text-2xl">
              {property.land_size >= 10 ? 'Großgrundbesitzer' : property.land_size >= 5 ? 'Landbesitzer' : 'Anfänger'}
            </div>
            <div className="font-nunito text-sm opacity-90 mt-2">Rang</div>
          </motion.div>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-8 bg-white rounded-3xl p-8 border-2 border-slate-200"
      >
        <h3 className="font-fredoka font-bold text-2xl text-slate-900 mb-4 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-yellow-400" />
          Tipps zum Erweitern
        </h3>
        <ul className="space-y-3 font-nunito text-slate-700">
          <li className="flex items-start gap-3">
            <span className="text-2xl">1️⃣</span>
            <span>Züchte mehr Fleecys, um dein Land zu vergrößern!</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-2xl">2️⃣</span>
            <span>Je 3 Fleecys erhältst du eine neue Parzelle.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-2xl">3️⃣</span>
            <span>Pflege deine Fleecys regelmäßig für Boni!</span>
          </li>
        </ul>
      </motion.div>
    </div>
  );
};
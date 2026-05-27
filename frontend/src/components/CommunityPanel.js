import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Users, TrendingUp, Sparkles } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const CommunityPanel = () => {
  const [activities, setActivities] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCommunityData();
  }, []);

  const loadCommunityData = async () => {
    try {
      const [activitiesRes, playersRes] = await Promise.all([
        axios.get(`${API_URL}/api/community/activities`, { withCredentials: true }),
        axios.get(`${API_URL}/api/community/players`, { withCredentials: true })
      ]);
      setActivities(activitiesRes.data);
      setPlayers(playersRes.data);
    } catch (error) {
      console.error('Error loading community data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center">
        <div className="font-fredoka text-2xl text-slate-700">Lädt Community...</div>
      </div>
    );
  }

  return (
    <div data-testid="community-panel" className="grid md:grid-cols-2 gap-8">
      {/* Activities Feed */}
      <div className="glass-card rounded-3xl p-8">
        <h2 className="font-fredoka font-black text-3xl text-slate-900 mb-6 flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-yellow-400" />
          Neueste Aktivitäten
        </h2>

        <div className="space-y-4 max-h-96 overflow-y-auto">
          {activities.length === 0 ? (
            <div className="text-center py-8 text-slate-500 font-nunito">
              Noch keine Aktivitäten
            </div>
          ) : (
            activities.map((activity, index) => (
              <motion.div
                key={activity.id || index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                data-testid={`activity-${index}`}
                className="bg-white rounded-2xl p-4 border-2 border-slate-100 hover:border-sky-200 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-pink-400 flex items-center justify-center text-white font-bold">
                    {activity.username?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1">
                    <p className="font-nunito text-slate-700">{activity.description}</p>
                    <p className="font-nunito text-xs text-slate-400 mt-1">
                      {new Date(activity.created_at).toLocaleString('de-DE')}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Players List */}
      <div className="glass-card rounded-3xl p-8">
        <h2 className="font-fredoka font-black text-3xl text-slate-900 mb-6 flex items-center gap-3">
          <Users className="w-8 h-8 text-sky-500" />
          Aktive Spieler
        </h2>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {players.length === 0 ? (
            <div className="text-center py-8 text-slate-500 font-nunito">
              Keine Spieler gefunden
            </div>
          ) : (
            players.map((player, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                data-testid={`player-${index}`}
                className="bg-white rounded-2xl p-4 border-2 border-slate-100 hover:border-sky-200 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center text-white font-bold text-lg">
                      {player.username?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <div className="font-nunito font-bold text-slate-900">{player.username}</div>
                      <div className="font-nunito text-sm text-slate-500">
                        {player.fleecy_count} Fleecys
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-yellow-50 rounded-full px-4 py-2 border-2 border-yellow-200">
                    <TrendingUp className="w-4 h-4 text-yellow-600" />
                    <span className="font-fredoka font-bold text-yellow-700">Lvl {player.level}</span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
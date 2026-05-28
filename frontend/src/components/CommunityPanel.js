import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Users, TrendingUp, Sparkles, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Avatar } from './Avatar';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const CommunityPanel = () => {
  const [activities, setActivities] = useState([]);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [playerProfile, setPlayerProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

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

  const viewPlayerProfile = async (username) => {
    setSelectedPlayer(username);
    setProfileLoading(true);
    setPlayerProfile(null);

    try {
      const { data } = await axios.get(
        `${API_URL}/api/community/players/${encodeURIComponent(username)}/fleecys`,
        { withCredentials: true }
      );
      setPlayerProfile(data);
    } catch (error) {
      console.error('Error loading player profile:', error);
    } finally {
      setProfileLoading(false);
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
    <>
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
                  onClick={() => viewPlayerProfile(activity.username)}
                  className="bg-white rounded-2xl p-4 border-2 border-slate-100 hover:border-sky-300 hover:bg-sky-50 transition-all cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <Avatar
                      avatarPath={activity.avatar_path}
                      username={activity.username}
                      color="#0ea5e9"
                      size="sm"
                    />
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
                  onClick={() => viewPlayerProfile(player.username)}
                  className="bg-white rounded-2xl p-4 border-2 border-slate-100 hover:border-sky-300 hover:bg-sky-50 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar
                        avatarPath={player.avatar_path}
                        username={player.username}
                        color={player.favorite_color || '#f59e0b'}
                        size="md"
                      />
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

      {/* Player Profile Modal */}
      <Dialog open={!!selectedPlayer} onOpenChange={() => { setSelectedPlayer(null); setPlayerProfile(null); }}>
        <DialogContent className="sm:max-w-4xl rounded-3xl max-h-[85vh] overflow-y-auto" data-testid="player-profile-modal">
          <DialogHeader>
            <DialogTitle className="font-fredoka text-3xl text-center">
              {selectedPlayer}'s Fleecy-Sammlung
            </DialogTitle>
          </DialogHeader>

          {profileLoading && (
            <div className="text-center py-12 font-fredoka text-xl text-slate-700">
              Lädt Profil...
            </div>
          )}

          {playerProfile && (
            <div className="space-y-6">
              <div className="flex items-center justify-center gap-6 bg-gradient-to-r from-sky-50 to-pink-50 rounded-3xl p-6">
                <Avatar
                  avatarPath={playerProfile.avatar_path}
                  username={playerProfile.username}
                  color={playerProfile.favorite_color || '#f59e0b'}
                  size="lg"
                />
                <div>
                  <div className="font-fredoka font-bold text-2xl text-slate-900">{playerProfile.username}</div>
                  <div className="font-nunito text-slate-600">
                    Level {playerProfile.level} • {playerProfile.fleecy_count} Fleecys
                  </div>
                  {playerProfile.bio && (
                    <div className="font-nunito text-sm text-slate-500 mt-1 italic">{playerProfile.bio}</div>
                  )}
                </div>
              </div>

              {playerProfile.fleecys.length === 0 ? (
                <div className="text-center py-12 text-slate-500 font-nunito">
                  Dieser Spieler hat noch keine Fleecys
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {playerProfile.fleecys.map((fleecy, idx) => (
                    <motion.div
                      key={fleecy.id || idx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-white rounded-2xl overflow-hidden border-2 border-slate-200"
                      data-testid={`other-fleecy-${idx}`}
                    >
                      <div className="aspect-square bg-gradient-to-br from-sky-100 to-pink-100">
                        <img src={fleecy.image_url} alt={fleecy.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-3">
                        <div className="font-fredoka font-bold text-sm text-slate-900 truncate">{fleecy.name}</div>
                        {fleecy.rarity && (
                          <div className="text-xs font-nunito text-slate-500 mt-1">{fleecy.rarity}</div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

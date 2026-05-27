import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Button } from './ui/button';
import { Heart, Droplet, Smile, Sparkles } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const FleecyGallery = ({ fleecys, onCareSuccess, loading }) => {
  const [selectedFleecy, setSelectedFleecy] = useState(null);
  const [caring, setCaring] = useState(false);

  const handleCare = async (action) => {
    if (!selectedFleecy) return;
    setCaring(true);

    try {
      await axios.put(
        `${API_URL}/api/fleecys/${selectedFleecy.id}/care`,
        { action },
        { withCredentials: true }
      );
      await onCareSuccess();
      setSelectedFleecy(null);
    } catch (error) {
      console.error('Care action failed:', error);
    } finally {
      setCaring(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center">
        <div className="font-fredoka text-2xl text-slate-700">Lädt Fleecys...</div>
      </div>
    );
  }

  if (fleecys.length === 0) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center">
        <div className="text-6xl mb-4">🥚</div>
        <div className="font-fredoka text-2xl text-slate-700 mb-2">Noch keine Fleecys!</div>
        <div className="font-nunito text-slate-600">Gehe zur Zuchtstation, um dein erstes Fleecy zu züchten!</div>
      </div>
    );
  }

  return (
    <>
      <div data-testid="fleecy-gallery" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {fleecys.map((fleecy, index) => (
          <motion.div
            key={fleecy.id || index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05, rotate: 1 }}
            className="fleecy-card cursor-pointer"
            onClick={() => setSelectedFleecy(fleecy)}
            data-testid={`fleecy-card-${index}`}
          >
            <div className="aspect-square overflow-hidden rounded-t-3xl bg-gradient-to-br from-sky-100 to-pink-100">
              <img
                src={fleecy.image_url}
                alt={fleecy.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6">
              <h3 className="font-fredoka font-bold text-2xl text-slate-900 mb-4">{fleecy.name}</h3>
              
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 font-nunito text-sm text-slate-600">
                      <Heart className="w-4 h-4 text-green-500" />
                      <span>Hunger</span>
                    </div>
                    <span className="font-nunito font-bold text-sm">{fleecy.hunger}%</span>
                  </div>
                  <div className="stat-bar">
                    <div className="stat-fill hunger-fill" style={{ width: `${fleecy.hunger}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 font-nunito text-sm text-slate-600">
                      <Droplet className="w-4 h-4 text-sky-500" />
                      <span>Sauberkeit</span>
                    </div>
                    <span className="font-nunito font-bold text-sm">{fleecy.cleanliness}%</span>
                  </div>
                  <div className="stat-bar">
                    <div className="stat-fill cleanliness-fill" style={{ width: `${fleecy.cleanliness}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 font-nunito text-sm text-slate-600">
                      <Smile className="w-4 h-4 text-pink-500" />
                      <span>Laune</span>
                    </div>
                    <span className="font-nunito font-bold text-sm">{fleecy.mood}%</span>
                  </div>
                  <div className="stat-bar">
                    <div className="stat-fill mood-fill" style={{ width: `${fleecy.mood}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <Dialog open={!!selectedFleecy} onOpenChange={() => setSelectedFleecy(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-fredoka text-3xl text-center">
              {selectedFleecy?.name} pflegen
            </DialogTitle>
          </DialogHeader>

          {selectedFleecy && (
            <div className="space-y-6">
              <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-sky-100 to-pink-100">
                <img
                  src={selectedFleecy.image_url}
                  alt={selectedFleecy.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Button
                  data-testid="feed-button"
                  onClick={() => handleCare('feed')}
                  disabled={caring || selectedFleecy.hunger >= 100}
                  className="jelly-button flex-col h-auto py-4 bg-green-500 hover:bg-green-600 text-white rounded-2xl"
                >
                  <Heart className="w-6 h-6 mb-2" />
                  <span className="font-fredoka font-bold">Füttern</span>
                </Button>

                <Button
                  data-testid="clean-button"
                  onClick={() => handleCare('clean')}
                  disabled={caring || selectedFleecy.cleanliness >= 100}
                  className="jelly-button flex-col h-auto py-4 bg-sky-500 hover:bg-sky-600 text-white rounded-2xl"
                >
                  <Droplet className="w-6 h-6 mb-2" />
                  <span className="font-fredoka font-bold">Säubern</span>
                </Button>

                <Button
                  data-testid="pet-button"
                  onClick={() => handleCare('pet')}
                  disabled={caring || selectedFleecy.mood >= 100}
                  className="jelly-button flex-col h-auto py-4 bg-pink-500 hover:bg-pink-600 text-white rounded-2xl"
                >
                  <Smile className="w-6 h-6 mb-2" />
                  <span className="font-fredoka font-bold">Streicheln</span>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
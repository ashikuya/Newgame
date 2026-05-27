import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Heart, Sparkles } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const BreedingStation = ({ fleecys, onBreedSuccess }) => {
  const [parent1, setParent1] = useState(null);
  const [parent2, setParent2] = useState(null);
  const [name, setName] = useState('');
  const [breeding, setBreeding] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [newFleecy, setNewFleecy] = useState(null);
  const [error, setError] = useState('');

  const handleBreed = async () => {
    if (!parent1 || !parent2 || !name) {
      setError('Bitte wähle zwei Eltern und gib einen Namen ein!');
      return;
    }

    if (parent1.id === parent2.id) {
      setError('Ein Fleecy kann nicht mit sich selbst züchten!');
      return;
    }

    setError('');
    setBreeding(true);

    try {
      const { data } = await axios.post(
        `${API_URL}/api/fleecys/breed`,
        {
          parent1_id: parent1.id,
          parent2_id: parent2.id,
          name
        },
        { withCredentials: true }
      );

      setNewFleecy(data);
      setShowResult(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      setParent1(null);
      setParent2(null);
      setName('');
      await onBreedSuccess();
    } catch (error) {
      setError(error.response?.data?.detail || 'Zucht fehlgeschlagen!');
    } finally {
      setBreeding(false);
    }
  };

  if (fleecys.length < 2) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center">
        <div className="text-6xl mb-4">🥚</div>
        <div className="font-fredoka text-2xl text-slate-700 mb-2">Du brauchst mindestens 2 Fleecys zum Züchten!</div>
        <div className="font-nunito text-slate-600">Komm später wieder, wenn du mehr Fleecys hast.</div>
      </div>
    );
  }

  return (
    <>
      <div data-testid="breeding-station" className="glass-card rounded-3xl p-8">
        <div className="text-center mb-8">
          <h2 className="font-fredoka font-black text-4xl text-slate-900 mb-2">
            <Heart className="inline w-10 h-10 text-pink-500 mr-2" />
            Zuchtstation
          </h2>
          <p className="font-nunito text-slate-600">Wähle zwei Eltern-Fleecys aus, um ein neues Fleecy zu züchten!</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Parent 1 Selection */}
          <div>
            <Label className="font-fredoka text-xl text-slate-700 mb-4 block">Elternteil 1</Label>
            <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
              {fleecys.map((fleecy) => (
                <motion.div
                  key={fleecy.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setParent1(fleecy)}
                  data-testid={`select-parent1-${fleecy.id}`}
                  className={`cursor-pointer rounded-2xl border-4 p-3 transition-all ${
                    parent1?.id === fleecy.id
                      ? 'border-pink-500 bg-pink-50'
                      : 'border-slate-200 bg-white hover:border-sky-300'
                  }`}
                >
                  <img
                    src={fleecy.image_url}
                    alt={fleecy.name}
                    className="w-full aspect-square object-cover rounded-xl mb-2"
                  />
                  <div className="font-nunito font-bold text-sm text-center truncate">{fleecy.name}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Parent 2 Selection */}
          <div>
            <Label className="font-fredoka text-xl text-slate-700 mb-4 block">Elternteil 2</Label>
            <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
              {fleecys.map((fleecy) => (
                <motion.div
                  key={fleecy.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setParent2(fleecy)}
                  data-testid={`select-parent2-${fleecy.id}`}
                  className={`cursor-pointer rounded-2xl border-4 p-3 transition-all ${
                    parent2?.id === fleecy.id
                      ? 'border-sky-500 bg-sky-50'
                      : 'border-slate-200 bg-white hover:border-sky-300'
                  }`}
                >
                  <img
                    src={fleecy.image_url}
                    alt={fleecy.name}
                    className="w-full aspect-square object-cover rounded-xl mb-2"
                  />
                  <div className="font-nunito font-bold text-sm text-center truncate">{fleecy.name}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Name Input */}
        <div className="mb-6">
          <Label htmlFor="fleecy-name" className="font-fredoka text-xl text-slate-700 mb-3 block">
            Name für das neue Fleecy
          </Label>
          <Input
            id="fleecy-name"
            data-testid="fleecy-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="z.B. Flauschbert"
            className="h-14 text-lg rounded-2xl border-2 border-sky-200 focus:border-sky-400 focus:ring-4 focus:ring-sky-200"
          />
        </div>

        {error && (
          <div data-testid="breed-error" className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 text-red-600 font-nunito mb-6">
            {error}
          </div>
        )}

        {/* Breed Button */}
        <Button
          data-testid="breed-button"
          onClick={handleBreed}
          disabled={breeding || !parent1 || !parent2 || !name}
          className="jelly-button w-full bg-gradient-to-r from-pink-500 to-sky-500 hover:from-pink-600 hover:to-sky-600 text-white font-fredoka font-bold text-2xl h-16 rounded-full"
        >
          {breeding ? (
            <>
              <Sparkles className="w-6 h-6 mr-2 animate-spin" />
              Züchtet...
            </>
          ) : (
            <>
              <Heart className="w-6 h-6 mr-2" />
              Jetzt züchten!
            </>
          )}
        </Button>

        {parent1 && parent2 && (
          <div className="mt-6 flex items-center justify-center gap-4">
            <div className="text-center">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-pink-500 mb-2">
                <img src={parent1.image_url} alt={parent1.name} className="w-full h-full object-cover" />
              </div>
              <div className="font-nunito font-bold text-sm">{parent1.name}</div>
            </div>
            <Heart className="w-8 h-8 text-pink-500" />
            <div className="text-center">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-sky-500 mb-2">
                <img src={parent2.image_url} alt={parent2.name} className="w-full h-full object-cover" />
              </div>
              <div className="font-nunito font-bold text-sm">{parent2.name}</div>
            </div>
          </div>
        )}
      </div>

      {/* Breeding Result Dialog */}
      <Dialog open={showResult} onOpenChange={setShowResult}>
        <DialogContent className="sm:max-w-lg rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-fredoka text-4xl text-center">
              <Sparkles className="inline w-10 h-10 text-yellow-400 mr-2" />
              Ein neues Fleecy!
            </DialogTitle>
          </DialogHeader>

          {newFleecy && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="text-center space-y-6"
            >
              <div className="relative">
                <img
                  src="https://static.prod-images.emergentagent.com/jobs/edc8dc0d-0f1d-48c3-a1e9-ed57339a7793/images/ed7d10cc45c40c072c62034401fefe47cd144b90531ea1e15d612dd3fce2ceb7.png"
                  alt="Egg"
                  className="w-48 h-48 mx-auto mb-4"
                />
              </div>

              <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-sky-100 to-pink-100">
                <img
                  src={newFleecy.image_url}
                  alt={newFleecy.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h3 className="font-fredoka font-black text-3xl text-slate-900 mb-2">{newFleecy.name}</h3>
                <p className="font-nunito text-slate-600">wurde erfolgreich gezüchtet!</p>
              </div>

              <Button
                data-testid="close-result-button"
                onClick={() => setShowResult(false)}
                className="jelly-button w-full bg-gradient-to-r from-sky-500 to-pink-500 hover:from-sky-600 hover:to-pink-600 text-white font-fredoka font-bold text-xl h-14 rounded-full"
              >
                Fantastisch!
              </Button>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
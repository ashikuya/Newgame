import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { ShoppingBag, Sparkles, Coins } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const EggShop = ({ user, onPurchase }) => {
  const [eggs, setEggs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEgg, setSelectedEgg] = useState(null);
  const [name, setName] = useState('');
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');
  const [hatchedFleecy, setHatchedFleecy] = useState(null);

  useEffect(() => {
    loadEggs();
  }, []);

  const loadEggs = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/shop/eggs`, { withCredentials: true });
      setEggs(data);
    } catch (err) {
      console.error('Error loading eggs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async () => {
    if (!selectedEgg || !name.trim()) {
      setError('Bitte gib deinem Fleecy einen Namen!');
      return;
    }

    if (user.taler < selectedEgg.price) {
      setError(`Du hast nicht genug Taler! Du brauchst ${selectedEgg.price} Taler.`);
      return;
    }

    setError('');
    setBuying(true);

    try {
      const { data } = await axios.post(
        `${API_URL}/api/shop/buy-egg`,
        { egg_type: selectedEgg.id, name: name.trim() },
        { withCredentials: true }
      );

      setHatchedFleecy(data);
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: [selectedEgg.color, '#ffd700', '#ec4899']
      });

      setSelectedEgg(null);
      setName('');
      await onPurchase();
    } catch (err) {
      setError(err.response?.data?.detail || 'Kauf fehlgeschlagen!');
    } finally {
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center">
        <div className="font-fredoka text-2xl text-slate-700">Lädt Ei-Shop...</div>
      </div>
    );
  }

  return (
    <>
      <div data-testid="egg-shop" className="glass-card rounded-3xl p-8">
        <div className="text-center mb-8">
          <h2 className="font-fredoka font-black text-4xl text-slate-900 mb-2">
            <ShoppingBag className="inline w-10 h-10 text-amber-500 mr-2" />
            Ei-Shop
          </h2>
          <p className="font-nunito text-slate-600">Kaufe magische Eier und brüte einzigartige Fleecys aus!</p>
          <div className="inline-flex items-center gap-2 mt-4 bg-amber-50 border-2 border-amber-300 rounded-full px-6 py-2">
            <Coins className="w-5 h-5 text-amber-600" />
            <span className="font-fredoka font-bold text-amber-700">Dein Guthaben: {user.taler} Taler</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {eggs.map((egg, index) => (
            <motion.div
              key={egg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, rotate: 1 }}
              data-testid={`egg-card-${egg.id}`}
              onClick={() => setSelectedEgg(egg)}
              className="cursor-pointer bg-white rounded-3xl overflow-hidden border-4 transition-all shadow-lg hover:shadow-xl"
              style={{ borderColor: egg.color }}
            >
              <div
                className="aspect-square flex items-center justify-center text-9xl"
                style={{
                  background: `linear-gradient(135deg, ${egg.color}20, ${egg.color}50)`
                }}
              >
                {egg.emoji}
              </div>
              <div className="p-5">
                <h3 className="font-fredoka font-bold text-xl text-slate-900 mb-1">{egg.name}</h3>
                <div
                  className="inline-block text-xs font-nunito font-bold px-3 py-1 rounded-full text-white mb-3"
                  style={{ backgroundColor: egg.color }}
                >
                  {egg.rarity}
                </div>
                <p className="font-nunito text-sm text-slate-600 mb-4">{egg.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Coins className="w-5 h-5 text-amber-500" />
                    <span className="font-fredoka font-bold text-lg text-slate-900">{egg.price}</span>
                  </div>
                  <Button
                    size="sm"
                    disabled={user.taler < egg.price}
                    className="jelly-button rounded-full bg-sky-500 hover:bg-sky-600 text-white font-fredoka font-bold"
                  >
                    Kaufen
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Buy Confirmation Dialog */}
      <Dialog open={!!selectedEgg} onOpenChange={() => { setSelectedEgg(null); setError(''); setName(''); }}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-fredoka text-3xl text-center">
              {selectedEgg?.name} kaufen?
            </DialogTitle>
          </DialogHeader>

          {selectedEgg && (
            <div className="space-y-6">
              <div
                className="aspect-square rounded-2xl flex items-center justify-center text-9xl"
                style={{
                  background: `linear-gradient(135deg, ${selectedEgg.color}20, ${selectedEgg.color}50)`
                }}
              >
                {selectedEgg.emoji}
              </div>

              <div className="text-center">
                <div
                  className="inline-block font-nunito font-bold px-4 py-1 rounded-full text-white mb-2"
                  style={{ backgroundColor: selectedEgg.color }}
                >
                  {selectedEgg.rarity}
                </div>
                <p className="font-nunito text-slate-600">{selectedEgg.description}</p>
              </div>

              <div>
                <Label className="font-fredoka text-lg text-slate-700 mb-2 block">
                  Name für dein neues Fleecy
                </Label>
                <Input
                  data-testid="egg-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="z.B. Funkelchen"
                  className="h-12 rounded-2xl border-2 border-sky-200 focus:border-sky-400 focus:ring-4 focus:ring-sky-200"
                />
              </div>

              {error && (
                <div data-testid="buy-error" className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 text-red-600 font-nunito text-sm">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between bg-amber-50 rounded-2xl p-4 border-2 border-amber-200">
                <span className="font-nunito font-bold text-slate-700">Preis:</span>
                <div className="flex items-center gap-2">
                  <Coins className="w-6 h-6 text-amber-500" />
                  <span className="font-fredoka font-black text-2xl text-amber-700">{selectedEgg.price}</span>
                </div>
              </div>

              <Button
                data-testid="confirm-buy-button"
                onClick={handleBuy}
                disabled={buying || user.taler < selectedEgg.price}
                className="jelly-button w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-fredoka font-bold text-xl h-14 rounded-full"
              >
                {buying ? (
                  <>
                    <Sparkles className="w-6 h-6 mr-2 animate-spin" />
                    Brütet aus...
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-6 h-6 mr-2" />
                    Ei kaufen & ausbrüten
                  </>
                )}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Hatch Result Dialog */}
      <Dialog open={!!hatchedFleecy} onOpenChange={() => setHatchedFleecy(null)}>
        <DialogContent className="sm:max-w-lg rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-fredoka text-4xl text-center">
              <Sparkles className="inline w-10 h-10 text-yellow-400 mr-2" />
              Ein neues Fleecy ist geschlüpft!
            </DialogTitle>
          </DialogHeader>

          {hatchedFleecy && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="text-center space-y-6"
            >
              <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-sky-100 to-pink-100">
                <img
                  src={hatchedFleecy.image_url}
                  alt={hatchedFleecy.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h3 className="font-fredoka font-black text-3xl text-slate-900 mb-2">{hatchedFleecy.name}</h3>
                {hatchedFleecy.rarity && (
                  <div className="inline-block font-nunito font-bold px-4 py-1 rounded-full text-white">
                    {hatchedFleecy.rarity}
                  </div>
                )}
              </div>

              <Button
                data-testid="close-hatch-button"
                onClick={() => setHatchedFleecy(null)}
                className="jelly-button w-full bg-gradient-to-r from-sky-500 to-pink-500 hover:from-sky-600 hover:to-pink-600 text-white font-fredoka font-bold text-xl h-14 rounded-full"
              >
                Wunderbar!
              </Button>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

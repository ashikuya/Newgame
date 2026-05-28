import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth, formatApiErrorDetail } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Sparkles, Crown } from 'lucide-react';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { user, login, register } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && user !== false) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData.username, formData.email, formData.password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="game-background min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {!showAuth ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mb-8"
            >
              <h1 className="font-fredoka font-black text-6xl sm:text-7xl lg:text-8xl tracking-tight text-slate-900 mb-4">
                <span className="bg-gradient-to-r from-sky-500 to-pink-500 bg-clip-text text-transparent">
                  Fleecys
                </span>
              </h1>
              <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-nunito font-bold text-slate-700">
                <Sparkles className="w-8 h-8 text-yellow-400" />
                <span>Die flauschigste Welt im Internet!</span>
                <Sparkles className="w-8 h-8 text-yellow-400" />
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-lg sm:text-xl text-slate-700 font-nunito mb-12 max-w-2xl mx-auto"
            >
              Züchte niedliche zauberhafte FellFlauschWesen, mausere Dich zum Großgrundbesitzer
              und werde Teil der flauschigsten Community!
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Button
                data-testid="get-started-btn"
                onClick={() => setShowAuth(true)}
                className="jelly-button bg-sky-500 hover:bg-sky-600 text-white font-fredoka font-bold text-2xl px-12 py-8 rounded-full h-auto transition-transform duration-200 hover:scale-105"
              >
                <Crown className="w-8 h-8 mr-3" />
                Jetzt kostenlos mitspielen!
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto"
            >
              <div className="glass-card rounded-3xl p-6">
                <div className="text-5xl mb-4">🥚</div>
                <h3 className="font-fredoka font-bold text-xl text-slate-900 mb-2">Züchten</h3>
                <p className="font-nunito text-slate-600">Erschaffe einzigartige Fleecys</p>
              </div>
              <div className="glass-card rounded-3xl p-6">
                <div className="text-5xl mb-4">🏡</div>
                <h3 className="font-fredoka font-bold text-xl text-slate-900 mb-2">Verwalten</h3>
                <p className="font-nunito text-slate-600">Baue dein Flausch-Imperium auf</p>
              </div>
              <div className="glass-card rounded-3xl p-6">
                <div className="text-5xl mb-4">👥</div>
                <h3 className="font-fredoka font-bold text-xl text-slate-900 mb-2">Community</h3>
                <p className="font-nunito text-slate-600">Trete der Flausch-Community bei</p>
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="glass-card rounded-3xl p-8 sm:p-12 max-w-md mx-auto"
          >
            <h2 className="font-fredoka font-black text-4xl text-center text-slate-900 mb-8">
              {isLogin ? 'Willkommen zurück!' : 'Jetzt registrieren!'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6" data-testid="auth-form">
              {!isLogin && (
                <div>
                  <Label htmlFor="username" className="font-nunito font-semibold text-slate-700">
                    Benutzername
                  </Label>
                  <Input
                    id="username"
                    data-testid="username-input"
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="mt-2 h-12 rounded-2xl border-2 border-sky-200 focus:border-sky-400 focus:ring-4 focus:ring-sky-200"
                    required
                  />
                </div>
              )}

              <div>
                <Label htmlFor="email" className="font-nunito font-semibold text-slate-700">
                  E-Mail
                </Label>
                <Input
                  id="email"
                  data-testid="email-input"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-2 h-12 rounded-2xl border-2 border-sky-200 focus:border-sky-400 focus:ring-4 focus:ring-sky-200"
                  required
                />
              </div>

              <div>
                <Label htmlFor="password" className="font-nunito font-semibold text-slate-700">
                  Passwort
                </Label>
                <Input
                  id="password"
                  data-testid="password-input"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="mt-2 h-12 rounded-2xl border-2 border-sky-200 focus:border-sky-400 focus:ring-4 focus:ring-sky-200"
                  required
                />
              </div>

              {error && (
                <div data-testid="error-message" className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 text-red-600 font-nunito text-sm">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                data-testid="auth-submit-btn"
                disabled={loading}
                className="jelly-button w-full bg-sky-500 hover:bg-sky-600 text-white font-fredoka font-bold text-xl h-14 rounded-full transition-transform duration-200"
              >
                {loading ? 'Bitte warten...' : isLogin ? 'Einloggen' : 'Registrieren'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <button
                data-testid="toggle-auth-mode-btn"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="font-nunito text-sky-600 hover:text-sky-700 font-semibold"
              >
                {isLogin ? 'Noch kein Konto? Jetzt registrieren!' : 'Bereits registriert? Hier einloggen!'}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
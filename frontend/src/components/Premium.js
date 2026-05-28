import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Crown, Coins, Sparkles, Check, X, Loader } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const PACKAGE_ICONS = {
  small: '🥚',
  medium: '🪺',
  large: '💎',
  mega: '👑'
};

const PACKAGE_COLORS = {
  small: { from: 'from-slate-400', to: 'to-slate-500', border: 'border-slate-300', bg: 'bg-slate-50' },
  medium: { from: 'from-sky-400', to: 'to-sky-500', border: 'border-sky-300', bg: 'bg-sky-50' },
  large: { from: 'from-purple-400', to: 'to-purple-500', border: 'border-purple-300', bg: 'bg-purple-50' },
  mega: { from: 'from-amber-400', to: 'to-orange-500', border: 'border-amber-300', bg: 'bg-amber-50' }
};

export const Premium = ({ onRefresh }) => {
  const [packages, setPackages] = useState({});
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    loadPackages();
    
    // Check for return from Stripe
    const sessionId = searchParams.get('session_id');
    if (sessionId) {
      setPaymentStatus({ status: 'checking', sessionId });
      pollPaymentStatus(sessionId, 0);
    }
  }, []);

  const loadPackages = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/payments/packages`, { withCredentials: true });
      setPackages(data);
    } catch (err) {
      console.error('Error loading packages:', err);
    } finally {
      setLoading(false);
    }
  };

  const pollPaymentStatus = async (sessionId, attempts) => {
    const maxAttempts = 8;
    const pollInterval = 2000;

    if (attempts >= maxAttempts) {
      setPaymentStatus({ status: 'timeout' });
      return;
    }

    try {
      const { data } = await axios.get(
        `${API_URL}/api/payments/checkout/status/${sessionId}`,
        { withCredentials: true }
      );

      if (data.payment_status === 'paid') {
        setPaymentStatus({ status: 'success', taler: data.taler_added });
        if (onRefresh) await onRefresh();
        // Clear URL param
        setSearchParams({});
        return;
      } else if (data.status === 'expired') {
        setPaymentStatus({ status: 'expired' });
        return;
      }

      setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), pollInterval);
    } catch (err) {
      setPaymentStatus({ status: 'error', error: err.message });
    }
  };

  const handleBuy = async (packageId) => {
    setBuying(packageId);
    try {
      const originUrl = window.location.origin;
      const { data } = await axios.post(
        `${API_URL}/api/payments/checkout/session`,
        { package_id: packageId, origin_url: originUrl },
        { withCredentials: true }
      );

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setBuying(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border-2 border-slate-200">
        <div className="font-fredoka text-2xl text-slate-700">Lädt Premium-Pakete...</div>
      </div>
    );
  }

  return (
    <div data-testid="premium-panel" className="space-y-6">
      {/* Payment Status Banner */}
      {paymentStatus && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-3xl p-6 border-2 ${
            paymentStatus.status === 'success'
              ? 'bg-green-50 border-green-300'
              : paymentStatus.status === 'checking'
              ? 'bg-blue-50 border-blue-300'
              : 'bg-red-50 border-red-300'
          }`}
          data-testid="payment-status"
        >
          {paymentStatus.status === 'checking' && (
            <div className="flex items-center gap-3">
              <Loader className="w-6 h-6 text-blue-600 animate-spin" />
              <div className="font-fredoka font-bold text-blue-700">Zahlung wird überprüft...</div>
            </div>
          )}
          {paymentStatus.status === 'success' && (
            <div className="flex items-center gap-3">
              <Check className="w-8 h-8 text-green-600" />
              <div>
                <div className="font-fredoka font-bold text-xl text-green-700">Zahlung erfolgreich! 🎉</div>
                <div className="font-nunito text-green-600">{paymentStatus.taler} Taler wurden deinem Konto gutgeschrieben!</div>
              </div>
            </div>
          )}
          {(paymentStatus.status === 'timeout' || paymentStatus.status === 'expired' || paymentStatus.status === 'error') && (
            <div className="flex items-center gap-3">
              <X className="w-6 h-6 text-red-600" />
              <div className="font-fredoka font-bold text-red-700">
                {paymentStatus.status === 'timeout' && 'Zahlung wird noch verarbeitet. Bitte später prüfen.'}
                {paymentStatus.status === 'expired' && 'Zahlungssitzung abgelaufen. Bitte erneut versuchen.'}
                {paymentStatus.status === 'error' && 'Fehler bei der Zahlungsprüfung.'}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 rounded-3xl p-8 border-2 border-amber-300 shadow-lg text-center">
        <Crown className="w-16 h-16 mx-auto text-amber-500 mb-3" />
        <h2 className="font-fredoka font-black text-4xl text-slate-900 mb-2">
          Premium Taler-Pakete
        </h2>
        <p className="font-nunito text-slate-700 text-lg">
          Unterstütze Fleecys und bekomme mehr Taler für seltene Eier und Hof-Ausbau!
        </p>
      </div>

      {/* Packages */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(packages).map(([key, pkg], idx) => {
          const colors = PACKAGE_COLORS[key];
          const isMega = key === 'mega';

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.03, rotate: isMega ? 0 : 1 }}
              className={`bg-white rounded-3xl overflow-hidden border-4 ${colors.border} shadow-xl ${isMega ? 'ring-4 ring-amber-300 ring-offset-2' : ''}`}
              data-testid={`package-${key}`}
            >
              {isMega && (
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-center py-2 font-fredoka font-bold text-sm">
                  ⭐ BELIEBTESTER WERT
                </div>
              )}
              <div className={`p-6 text-center ${colors.bg}`}>
                <div className="text-7xl mb-3">{PACKAGE_ICONS[key]}</div>
                <h3 className="font-fredoka font-black text-2xl text-slate-900 mb-1">{pkg.name}</h3>
                <p className="font-nunito text-sm text-slate-600">{pkg.description}</p>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center justify-center gap-2 bg-amber-50 rounded-2xl py-3 border-2 border-amber-200">
                  <Coins className="w-7 h-7 text-amber-500" />
                  <span className="font-fredoka font-black text-3xl text-amber-700">
                    {pkg.taler.toLocaleString('de-DE')}
                  </span>
                  <span className="font-nunito font-bold text-amber-600">Taler</span>
                </div>

                <div className="text-center">
                  <div className="font-fredoka font-black text-4xl text-slate-900">
                    {pkg.price_eur.toFixed(2).replace('.', ',')}€
                  </div>
                </div>

                <Button
                  data-testid={`buy-${key}-btn`}
                  onClick={() => handleBuy(key)}
                  disabled={buying !== null}
                  className={`jelly-button w-full bg-gradient-to-r ${colors.from} ${colors.to} hover:opacity-90 text-white font-fredoka font-bold text-lg h-12 rounded-full`}
                >
                  {buying === key ? (
                    <>
                      <Loader className="w-5 h-5 mr-2 animate-spin" />
                      Lädt...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Jetzt kaufen
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Info */}
      <div className="bg-sky-50 border-2 border-sky-200 rounded-3xl p-6">
        <h3 className="font-fredoka font-bold text-xl text-slate-900 mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-sky-500" />
          Was bekommst du?
        </h3>
        <ul className="space-y-2 font-nunito text-slate-700">
          <li className="flex items-center gap-2">
            <Check className="w-5 h-5 text-green-500 shrink-0" />
            <span>Taler werden sofort nach Zahlung gutgeschrieben</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-5 h-5 text-green-500 shrink-0" />
            <span>Mehr Eier kaufen (auch seltene und legendäre!)</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-5 h-5 text-green-500 shrink-0" />
            <span>Hof schneller ausbauen</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-5 h-5 text-green-500 shrink-0" />
            <span>Sichere Zahlung über Stripe</span>
          </li>
        </ul>
        <p className="font-nunito text-xs text-slate-500 mt-4">
          🔒 Testmodus aktiv - Verwende Stripe Testkarte 4242 4242 4242 4242
        </p>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { User, Save, Trophy, Coins, Sparkles, Calendar, Upload, Camera } from 'lucide-react';
import { Avatar } from './Avatar';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const COLOR_PRESETS = [
  '#0ea5e9', '#ec4899', '#a855f7', '#22c55e',
  '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6'
];

export const MeinProfil = ({ onUpdate }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [bio, setBio] = useState('');
  const [favoriteColor, setFavoriteColor] = useState('#0ea5e9');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/profile`, { withCredentials: true });
      setProfile(data);
      setBio(data.bio || '');
      setFavoriteColor(data.favorite_color || '#0ea5e9');
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await axios.put(
        `${API_URL}/api/profile`,
        { bio, favorite_color: favoriteColor },
        { withCredentials: true }
      );
      setProfile({ ...profile, ...data });
      setEditing(false);
      if (onUpdate) onUpdate();
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Bild ist zu groß (max. 5MB)');
      return;
    }

    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await axios.post(
        `${API_URL}/api/profile/avatar`,
        formData,
        {
          withCredentials: true,
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      setProfile({ ...profile, avatar_path: data.avatar_path });
      if (onUpdate) onUpdate();
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload fehlgeschlagen');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (loading || !profile) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border-2 border-slate-200">
        <div className="font-fredoka text-2xl text-slate-700">Lädt Profil...</div>
      </div>
    );
  }

  return (
    <div data-testid="mein-profil" className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-8 border-2 border-slate-200 shadow-lg">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="relative group">
            <Avatar
              avatarPath={profile.avatar_path}
              username={profile.username}
              color={favoriteColor}
              size="xl"
            />
            <button
              data-testid="upload-avatar-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1 -right-1 w-12 h-12 rounded-full bg-gradient-to-br from-sky-500 to-pink-500 flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform border-4 border-white"
            >
              {uploading ? (
                <Upload className="w-5 h-5 animate-spin" />
              ) : (
                <Camera className="w-5 h-5" />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleAvatarUpload}
              className="hidden"
              data-testid="avatar-file-input"
            />
          </div>

          <div className="flex-1 text-center md:text-left">
            <h2 className="font-fredoka font-black text-4xl text-slate-900 mb-2">{profile.username}</h2>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <div className="inline-flex items-center gap-2 bg-yellow-100 rounded-full px-4 py-1 border-2 border-yellow-300">
                <Trophy className="w-4 h-4 text-yellow-600" />
                <span className="font-fredoka font-bold text-yellow-700">Level {profile.level}</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-amber-100 rounded-full px-4 py-1 border-2 border-amber-300">
                <Coins className="w-4 h-4 text-amber-600" />
                <span className="font-fredoka font-bold text-amber-700">{profile.taler} Taler</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-pink-100 rounded-full px-4 py-1 border-2 border-pink-300">
                <Sparkles className="w-4 h-4 text-pink-600" />
                <span className="font-fredoka font-bold text-pink-700">{profile.fleecy_count} Fleecys</span>
              </div>
            </div>
            <div className="mt-3 font-nunito text-sm text-slate-500 flex items-center gap-2 justify-center md:justify-start">
              <Calendar className="w-4 h-4" />
              Mitglied seit {new Date(profile.created_at).toLocaleDateString('de-DE')}
            </div>
            {error && (
              <div className="mt-3 text-red-600 font-nunito text-sm">{error}</div>
            )}
          </div>
        </div>
      </div>

      {/* Bio & Settings */}
      <div className="bg-white rounded-3xl p-8 border-2 border-slate-200 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-fredoka font-black text-2xl text-slate-900 flex items-center gap-3">
            <User className="w-7 h-7 text-sky-500" />
            Über mich
          </h3>
          {!editing && (
            <Button
              data-testid="edit-profile-btn"
              onClick={() => setEditing(true)}
              variant="outline"
              className="rounded-full border-2"
            >
              Bearbeiten
            </Button>
          )}
        </div>

        {editing ? (
          <div className="space-y-4">
            <div>
              <Label className="font-nunito font-semibold mb-2 block">Über mich</Label>
              <textarea
                data-testid="bio-input"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Erzähle etwas über dich..."
                className="w-full rounded-2xl border-2 border-sky-200 h-32 p-3 font-nunito focus:border-sky-400 focus:ring-4 focus:ring-sky-200 outline-none"
                maxLength={500}
              />
            </div>
            <div>
              <Label className="font-nunito font-semibold mb-2 block">Lieblingsfarbe (Avatar-Fallback)</Label>
              <div className="flex flex-wrap gap-3">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    data-testid={`color-${color}`}
                    onClick={() => setFavoriteColor(color)}
                    className={`w-12 h-12 rounded-full border-4 transition-all ${
                      favoriteColor === color ? 'border-slate-700 scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                data-testid="save-profile-btn"
                onClick={handleSave}
                disabled={saving}
                className="jelly-button bg-gradient-to-r from-sky-500 to-pink-500 hover:from-sky-600 hover:to-pink-600 text-white font-fredoka font-bold rounded-full"
              >
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Speichert...' : 'Speichern'}
              </Button>
              <Button
                onClick={() => {
                  setEditing(false);
                  setBio(profile.bio || '');
                  setFavoriteColor(profile.favorite_color || '#0ea5e9');
                }}
                variant="outline"
                className="rounded-full border-2"
              >
                Abbrechen
              </Button>
            </div>
          </div>
        ) : (
          <div>
            {profile.bio ? (
              <p className="font-nunito text-slate-700 whitespace-pre-wrap text-lg">{profile.bio}</p>
            ) : (
              <p className="font-nunito text-slate-400 italic">Noch keine Beschreibung. Klicke auf "Bearbeiten", um deine Bio hinzuzufügen!</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

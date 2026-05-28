import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ScrollText, Plus, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export const SchwarzesBrett = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/board`, { withCredentials: true });
      setPosts(data);
    } catch (err) {
      console.error('Error loading board:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async () => {
    if (!title.trim() || !content.trim()) return;
    setPosting(true);
    try {
      await axios.post(
        `${API_URL}/api/board`,
        { title, content },
        { withCredentials: true }
      );
      setTitle('');
      setContent('');
      setShowCreate(false);
      await loadPosts();
    } catch (err) {
      console.error('Error posting:', err);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div data-testid="schwarzes-brett" className="bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-fredoka font-black text-3xl text-slate-900 flex items-center gap-3">
          <ScrollText className="w-9 h-9 text-amber-600" />
          Schwarzes Brett
        </h2>
        <Button
          data-testid="new-post-btn"
          onClick={() => setShowCreate(true)}
          className="jelly-button bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-fredoka font-bold rounded-full"
        >
          <Plus className="w-5 h-5 mr-1" />
          Neuer Aushang
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 font-fredoka text-xl text-slate-700">Lädt Aushänge...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <div className="font-fredoka text-xl text-slate-700">Noch keine Aushänge!</div>
          <div className="font-nunito text-slate-500 mt-2">Sei der Erste und teile etwas mit der Community</div>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post, idx) => (
            <motion.div
              key={post.id || idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              data-testid={`board-post-${idx}`}
              className="bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-2xl p-5 hover:shadow-md transition-shadow"
              style={{ transform: `rotate(${(idx % 2 === 0 ? -0.5 : 0.5)}deg)` }}
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-400 to-pink-400 flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {post.username?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="flex-1">
                  <h3 className="font-fredoka font-bold text-xl text-slate-900 mb-1">{post.title}</h3>
                  <div className="font-nunito text-xs text-slate-500 mb-3">
                    Von <span className="font-bold">{post.username}</span> · {new Date(post.created_at).toLocaleString('de-DE')}
                  </div>
                  <p className="font-nunito text-slate-700 whitespace-pre-wrap">{post.content}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-fredoka text-2xl">Neuer Aushang</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="font-nunito font-semibold mb-2 block">Titel</Label>
              <Input
                data-testid="post-title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Was möchtest du teilen?"
                className="rounded-2xl border-2 border-sky-200 h-12"
                maxLength={100}
              />
            </div>
            <div>
              <Label className="font-nunito font-semibold mb-2 block">Nachricht</Label>
              <textarea
                data-testid="post-content-input"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Deine Nachricht..."
                className="w-full rounded-2xl border-2 border-sky-200 h-32 p-3 font-nunito focus:border-sky-400 focus:ring-4 focus:ring-sky-200 outline-none"
                maxLength={1000}
              />
            </div>
            <Button
              data-testid="submit-post-btn"
              onClick={handlePost}
              disabled={posting || !title.trim() || !content.trim()}
              className="jelly-button w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-fredoka font-bold text-lg h-12 rounded-full"
            >
              {posting ? 'Sendet...' : 'Aushang veröffentlichen'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

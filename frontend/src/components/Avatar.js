import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

/**
 * Avatar component - shows user avatar image or fallback initial
 * Loads image as blob with auth cookies
 */
export const Avatar = ({ avatarPath, username, color = '#0ea5e9', size = 'md', className = '' }) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const sizeClasses = {
    xs: 'w-8 h-8 text-sm',
    sm: 'w-10 h-10 text-base',
    md: 'w-12 h-12 text-lg',
    lg: 'w-20 h-20 text-3xl',
    xl: 'w-32 h-32 text-6xl'
  };

  useEffect(() => {
    let cancelled = false;
    let currentBlobUrl = null;

    if (avatarPath) {
      setLoading(true);
      axios
        .get(`${API_URL}/api/files/${avatarPath}`, {
          withCredentials: true,
          responseType: 'blob'
        })
        .then((response) => {
          if (!cancelled) {
            currentBlobUrl = URL.createObjectURL(response.data);
            setBlobUrl(currentBlobUrl);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            console.error('Avatar load failed:', err);
            setBlobUrl(null);
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    } else {
      setBlobUrl(null);
    }

    return () => {
      cancelled = true;
      if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
    };
  }, [avatarPath]);

  const initial = username?.[0]?.toUpperCase() || '?';

  if (blobUrl) {
    return (
      <div className={`${sizeClasses[size]} rounded-full overflow-hidden shrink-0 border-2 border-white shadow-md ${className}`}>
        <img src={blobUrl} alt={username} className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center text-white font-fredoka font-black shrink-0 shadow-md ${className}`}
      style={{ background: `linear-gradient(135deg, ${color}, ${color}dd)` }}
    >
      {loading ? '...' : initial}
    </div>
  );
};

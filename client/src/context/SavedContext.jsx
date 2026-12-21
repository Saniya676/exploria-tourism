import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { favoriteService, packageService } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const GUEST_STORAGE_KEY = 'exploria_saved_guest_ids';
const SavedContext = createContext();

function readGuestIds() {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(Number).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function writeGuestIds(ids) {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore quota errors
  }
}

export function SavedProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [savedIds, setSavedIds] = useState([]);
  const [savedPackages, setSavedPackages] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSaved = useCallback(async () => {
    try {
      setLoading(true);
      if (user) {
        const res = await favoriteService.getMy();
        if (res.success) {
          setSavedPackages(res.data);
          setSavedIds(res.data.map((p) => Number(p.id)));
        }
      } else {
        const localIds = readGuestIds();
        setSavedIds(localIds);
        if (localIds.length === 0) {
          setSavedPackages([]);
        } else {
          const allRes = await packageService.getAll();
          if (allRes.success) {
            const matched = allRes.data.filter((p) => localIds.includes(Number(p.id)));
            setSavedPackages(matched);
          }
        }
      }
    } catch {
      // fail silently on background wishlist load
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchSaved();
  }, [fetchSaved]);

  async function toggleFavorite(packageId, pkgObject = null) {
    const numId = Number(packageId);

    // Guests save/unsave locally in localStorage
    if (!user) {
      const current = readGuestIds();
      const exists = current.includes(numId);
      const nextIds = exists ? current.filter((id) => id !== numId) : [...current, numId];
      writeGuestIds(nextIds);
      setSavedIds(nextIds);

      if (exists) {
        setSavedPackages((prev) => prev.filter((p) => Number(p.id) !== numId));
        showToast('Removed from Saved Trips.', 'info');
        return false;
      } else {
        if (pkgObject) {
          setSavedPackages((prev) => (prev.some((p) => Number(p.id) === numId) ? prev : [...prev, pkgObject]));
        } else {
          fetchSaved();
        }
        showToast('Saved to your wishlist on this device.', 'success');
        return true;
      }
    }

    // Logged-in users sync with backend API
    try {
      const res = await favoriteService.toggle(numId);
      if (res.success) {
        showToast(res.isSaved ? 'Saved to your wishlist.' : 'Removed from Saved Trips.', res.isSaved ? 'success' : 'info');
        await fetchSaved();
        return res.isSaved;
      }
    } catch (err) {
      showToast(err.message || 'Could not update Saved Trips.', 'error');
    }
    return false;
  }

  function isSaved(packageId) {
    return savedIds.includes(Number(packageId));
  }

  return (
    <SavedContext.Provider
      value={{
        savedIds,
        savedPackages,
        savedCount: savedIds.length,
        loading,
        toggleFavorite,
        isSaved,
        fetchSaved,
      }}
    >
      {children}
    </SavedContext.Provider>
  );
}

export function useSaved() {
  return useContext(SavedContext);
}

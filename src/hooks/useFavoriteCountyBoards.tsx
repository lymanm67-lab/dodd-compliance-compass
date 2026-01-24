import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "fdc_favorite_county_boards";

export function useFavoriteCountyBoards() {
  const [favorites, setFavorites] = useState<string[]>([]);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading favorite county boards:", error);
    }
  }, []);

  // Save favorites to localStorage whenever they change
  const saveFavorites = useCallback((newFavorites: string[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newFavorites));
      setFavorites(newFavorites);
    } catch (error) {
      console.error("Error saving favorite county boards:", error);
    }
  }, []);

  const addFavorite = useCallback((county: string) => {
    if (!favorites.includes(county)) {
      saveFavorites([...favorites, county]);
    }
  }, [favorites, saveFavorites]);

  const removeFavorite = useCallback((county: string) => {
    saveFavorites(favorites.filter(f => f !== county));
  }, [favorites, saveFavorites]);

  const toggleFavorite = useCallback((county: string) => {
    if (favorites.includes(county)) {
      removeFavorite(county);
    } else {
      addFavorite(county);
    }
  }, [favorites, addFavorite, removeFavorite]);

  const isFavorite = useCallback((county: string) => {
    return favorites.includes(county);
  }, [favorites]);

  const clearFavorites = useCallback(() => {
    saveFavorites([]);
  }, [saveFavorites]);

  return {
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    clearFavorites,
    favoritesCount: favorites.length,
  };
}

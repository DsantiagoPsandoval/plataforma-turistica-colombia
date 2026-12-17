import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabaseClient } from '../lib/supabase';

const LOCAL_FAV_KEY = 'colombia_turismo_favorites';

interface FavoritesContextValue {
  favoriteSlugs: string[];
  isFavorite: (slug: string) => boolean;
  toggleFavorite: (slug: string, destinationId?: string) => Promise<void>;
  count: number;
}

const FavoritesContext = createContext<FavoritesContextValue>({
  favoriteSlugs: [],
  isFavorite: () => false,
  toggleFavorite: async () => {},
  count: 0,
});

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_FAV_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_FAV_KEY, JSON.stringify(favoriteSlugs));
    } catch {
      // Ignora restricciones de almacenamiento privado
    }
  }, [favoriteSlugs]);

  const isFavorite = (slug: string) => favoriteSlugs.includes(slug);

  const toggleFavorite = async (slug: string, destinationId?: string) => {
    const exists = favoriteSlugs.includes(slug);
    setFavoriteSlugs((prev) => (exists ? prev.filter((s) => s !== slug) : [...prev, slug]));

    // Si hay usuario autenticado en Supabase, sincronizar con tabla public.favorites
    if (supabaseClient && destinationId) {
      try {
        const { data: userData } = await supabaseClient.auth.getUser();
        const userId = userData?.user?.id;
        if (!userId) return;

        if (exists) {
          await supabaseClient
            .from('favorites')
            .delete()
            .eq('user_id', userId)
            .eq('destination_id', destinationId);
        } else {
          await supabaseClient
            .from('favorites')
            .upsert({ user_id: userId, destination_id: destinationId });
        }
      } catch {
        // Mantiene estado local si el ID no es UUID de Supabase todavía
      }
    }
  };

  return (
    <FavoritesContext.Provider
      value={{
        favoriteSlugs,
        isFavorite,
        toggleFavorite,
        count: favoriteSlugs.length,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);

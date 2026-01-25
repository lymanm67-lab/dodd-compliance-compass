import { useState, useEffect } from "react";

export interface BookmarkedForm {
  id: string;
  name: string;
  url: string;
  category: string;
  bookmarkedAt: string;
}

export function useFormBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkedForm[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("dodd-form-bookmarks");
    if (stored) {
      try {
        setBookmarks(JSON.parse(stored));
      } catch (e) {
        console.error("Error parsing bookmarks:", e);
        setBookmarks([]);
      }
    }
  }, []);

  const saveBookmarks = (newBookmarks: BookmarkedForm[]) => {
    setBookmarks(newBookmarks);
    localStorage.setItem("dodd-form-bookmarks", JSON.stringify(newBookmarks));
  };

  const addBookmark = (form: Omit<BookmarkedForm, "bookmarkedAt">) => {
    if (bookmarks.some((b) => b.id === form.id)) return;
    const newBookmarks = [
      ...bookmarks,
      { ...form, bookmarkedAt: new Date().toISOString() },
    ];
    saveBookmarks(newBookmarks);
  };

  const removeBookmark = (id: string) => {
    const newBookmarks = bookmarks.filter((b) => b.id !== id);
    saveBookmarks(newBookmarks);
  };

  const isBookmarked = (id: string) => bookmarks.some((b) => b.id === id);

  const toggleBookmark = (form: Omit<BookmarkedForm, "bookmarkedAt">) => {
    if (isBookmarked(form.id)) {
      removeBookmark(form.id);
    } else {
      addBookmark(form);
    }
  };

  return {
    bookmarks,
    addBookmark,
    removeBookmark,
    isBookmarked,
    toggleBookmark,
  };
}

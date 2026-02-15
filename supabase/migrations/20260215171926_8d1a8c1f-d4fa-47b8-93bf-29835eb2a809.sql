-- Fix: Make custom-slides bucket private
UPDATE storage.buckets SET public = false WHERE id = 'custom-slides';
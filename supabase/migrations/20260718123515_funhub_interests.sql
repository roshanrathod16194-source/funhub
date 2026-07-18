/*
# FunHub interests & post categories

## Overview
Adds an onboarding step where users pick favorite content categories, and tags posts/reels with a category so the feed can personalize.

## Changes
- `profiles.interests` (text[]) — array of category keys the user picked during onboarding. NULL = not yet onboarded.
- `posts.category` (text) — category key for the post.
- `reels.category` (text) — category key for the reel.

## Security
- profiles already has owner-scoped RLS; new columns inherit. No policy changes needed.
- posts/reels already allow authenticated SELECT and owner INSERT/UPDATE; new columns inherit.

## Notes
- Categories are free-text keys but the app uses a fixed set (e.g. travel, food, fashion, sports, music, art, tech, nature, fitness, gaming, photography, lifestyle).
- Existing rows get category = 'lifestyle' as a neutral default.
*/

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS interests text[];

ALTER TABLE posts ADD COLUMN IF NOT EXISTS category text DEFAULT 'lifestyle';
ALTER TABLE reels ADD COLUMN IF NOT EXISTS category text DEFAULT 'lifestyle';

CREATE INDEX IF NOT EXISTS posts_category_idx ON posts(category);
CREATE INDEX IF NOT EXISTS reels_category_idx ON reels(category);

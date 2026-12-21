-- What a leaderboard run was typed with: source plus optional punctuation (+p) and numbers (+n).
ALTER TABLE typing_scores ADD COLUMN variant TEXT NOT NULL DEFAULT 'work+p+n';

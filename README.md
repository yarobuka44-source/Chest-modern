# YARO CHESS

A mobile-first chess game built around classic chess rules and a multiverse style system.

## Current implementation
- Legal chess movement, captures, check/checkmate/draw detection through chess.js.
- Responsive local two-player board with new game, undo and board flip.
- Three initial visual themes: Breathing Forms, Astral Covenant and Neon Circuit.
- Theme-specific arena colors, atmosphere, material notes and distinct passive/active ability descriptions for all six piece types.
- A charge-and-capture effect foundation; abilities are deliberately kept separate from classic move legality.
- Automated tests and a GitHub Actions build workflow.

## Run locally
```bash
npm install
npm test
npm run build
npm run dev
```

Open the local Vite address shown in the terminal. For Android Termux, install Node.js and Git, clone this repository, then run the same commands.

## Design rules
1. Keep traditional King, Queen, Rook, Bishop, Knight and Pawn silhouettes recognizable.
2. Styles change material, engraving, trim, color, aura and effects—not the identity of the chess piece.
3. Each style owns its arena and its six individual passive/active ability concepts.
4. Classic chess remains the default ruleset. A future ability-battle ruleset must be an explicit separate mode.
5. Keep effects brief and mobile-performance aware; avoid heavyweight animation dependencies.

## Development roadmap
- [x] Mobile-first playable classic chess foundation
- [x] Three theme data sets and individual ability concepts for six piece types
- [x] Ability charge and capture-effect foundation
- [x] Automated rule/style tests and CI workflow
- [ ] Original SVG/CSS piece treatments that retain classic silhouettes
- [ ] Full per-piece ability mechanics and a balanced optional ability mode
- [ ] Finished capture/skill animations and distinct arena art
- [x] Local game/theme save and restore
- [x] PGN import and export
- [x] Move history and pawn promotion choices
- [ ] Further accessibility polish
- [ ] Multiplayer, matchmaking and persistent collections (requires backend design)

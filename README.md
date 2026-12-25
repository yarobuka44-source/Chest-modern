# YARO CHESS

A mobile-first chess game built around classic chess rules and a multiverse style system.

## Current implementation
- Legal chess movement, captures, check/checkmate/draw detection through chess.js.
- Responsive local two-player board with new game, undo and board flip.
- Three initial visual themes: Breathing Forms, Astral Covenant and Neon Circuit.
- Theme-specific CSS arenas, board palettes, materials, ornaments, passive details and active capture effects for all six recognizable chess-piece silhouettes.
- Independent White/Black ability charges with six piece-specific passive visual forms and active capture effects per theme. The current ability layer is cosmetic and never changes legal chess moves, turn order or check rules.
- Automated chess-rule, style and ability tests; CI runs a full dependency audit, tests and production build.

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
4. Classic chess is the complete current ruleset. Style abilities are visual-only; any future tactical ability-battle ruleset must be a separate, explicitly selected mode.
5. Keep effects brief and mobile-performance aware; avoid heavyweight animation dependencies.

## Development roadmap
- [x] Mobile-first playable classic chess foundation
- [x] Three theme data sets and individual ability concepts for six piece types
- [x] Ability charge and capture-effect foundation
- [x] Automated rule/style tests and CI workflow
- [x] Original custom SVG piece artwork that retains classic silhouettes and style-specific engravings
- [ ] Full per-piece ability mechanics and a balanced optional ability mode
- [ ] Expanded cinematic capture/skill effects and bespoke arena artwork
- [x] Local game/theme save and restore
- [x] PGN import and export
- [x] Move history and pawn promotion choices
- [x] Live status announcements, screen-reader square labels, visible check indicator and reduced-motion support
- [ ] Multiplayer, matchmaking and persistent collections (requires backend design)

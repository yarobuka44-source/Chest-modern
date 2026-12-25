# YARO CHESS

A mobile-first chess game built around classic chess rules and a multiverse style system.

## Current implementation
- Legal chess movement, captures, check/checkmate/draw detection through chess.js.
- Responsive local two-player board with new game, undo and board flip.
- Six visual themes: Breathing Forms, Astral Covenant, Neon Circuit, Abyssal Archive, Imperial Atelier and Verdant Spirit.
- Theme-specific CSS arenas, board palettes, materials, ornaments, passive details and active capture effects for all six recognizable chess-piece silhouettes.
- Independent White/Black ability charges with six piece-specific passive visual forms and active capture effects per theme. The current ability layer is cosmetic and never changes legal chess moves, turn order or check rules.
- Automated chess-rule, style and ability tests; CI runs a full dependency audit, tests and production build.

## Release scope
- Local two-player chess on one device; no account, paid API, backend or network service is required.
- Complete classic chess rules are handled by chess.js, including castling, en passant, promotion, checkmate and draw conditions.
- Style abilities are visual-only: passive piece auras and charged capture effects. They never change move legality or chess outcomes.
- The current game, theme, board orientation and ability state are saved in the browser's local storage. PGN is used for portable game records.
- Installable PWA shell with lightweight offline caching after the first successful load; no remote API or account is required.

## Run locally
```bash
npm install
npm test
npm run build
npm run smoke
npm run dev
```

Open the local Vite address shown in the terminal.

## Android / Termux
Install Git and Node.js if they are not already available, then clone and build:
```bash
pkg update
pkg install git nodejs-lts curl
cd ~
git clone https://github.com/yarobuka44-source/Chest-modern.git
cd Chest-modern
npm install
npm test
npm run build
npm run smoke
npm run preview -- --host 127.0.0.1
```
Open `http://127.0.0.1:4173` in Chrome on the same phone. Keep the Termux process running while playing. In Chrome, use **Install app** or **Add to Home screen** from the browser menu when offered. The offline shell is cached after the first successful app load. If you already cloned the project, use `cd ~/Chest-modern && git pull --ff-only && npm install && npm test && npm run build && npm run smoke && npm run preview -- --host 127.0.0.1` instead of cloning again.

## Design rules
1. Keep traditional King, Queen, Rook, Bishop, Knight and Pawn silhouettes recognizable.
2. Styles change material, engraving, trim, color, aura and effects—not the identity of the chess piece.
3. Each style owns its arena and its six individual passive/active ability concepts.
4. Classic chess is the complete current ruleset. Style abilities are visual-only; any future tactical ability-battle ruleset must be a separate, explicitly selected mode.
5. Keep effects brief and mobile-performance aware; avoid heavyweight animation dependencies.

## Development roadmap
- [x] Mobile-first playable classic chess foundation
- [x] Six theme data sets and individual ability concepts for six piece types
- [x] Ability charge and capture-effect foundation
- [x] Automated rule/style tests and CI workflow
- [x] Original custom SVG piece artwork that retains classic silhouettes and style-specific engravings
- [x] Six piece-specific passive visuals and active capture signatures across all six themes
- [x] Six distinct lightweight CSS arenas, capture bursts and skill-charge feedback
- [x] Local game/theme save and restore
- [x] PGN import and export
- [x] Move history and pawn promotion choices
- [x] Live status announcements, screen-reader square labels, visible check indicator and reduced-motion support
- [x] Installable PWA manifest, original app icon and offline shell caching
- Future expansion (not part of this local v1): online multiplayer, matchmaking, AI opponents or a separate tactical ability mode.

# YARO CHESS

A mobile-first chess game built around classic chess rules and a multiverse style system.

## Current implementation
- Legal chess movement, captures, check/checkmate/draw detection through chess.js.
- Responsive local two-player board with new game, undo and board flip.
- Tactical move hints powered by the offline YARO BOT search; suggested origin and destination squares are highlighted without changing the position.
- End-of-match result panel with one-tap rematch; friend-room rematches are host-authoritative.
- Local quick move review with best/good/inaccuracy/mistake/blunder estimates for up to 40 plies. It is a lightweight one-ply heuristic, not a tournament-grade engine verdict.
- Player profile, recent match history, win rate, streaks and Bot/Friend/Local splits stored only in local storage.
- Six-hero Queen collection with per-style mastery, local XP/levels and match-based achievements.
- Friend-room chat with message length limits, safe text rendering and retry controls for interrupted connections.
- Copy current FEN position to the clipboard for sharing or analysis; PGN remains available for full game records.
- Automatic YARO BOT opponent enabled by default at Normal difficulty, with Easy/Normal/Hard minimax search and an explicit Off option.
- Friend Rooms using PeerJS/WebRTC data channels; share the full room ID to invite a friend.
- Separate Classic Mode and Battle Mode. Classic Mode keeps official chess rules; Battle Mode adds character-specific Queen passives, energy and active skills.
- Six visual themes: Breathing Forms, Astral Covenant, Neon Circuit, Abyssal Archive, Imperial Atelier and Verdant Spirit.
- Theme-specific CSS arenas, board palettes, materials, ornaments, passive details and active capture effects for all six recognizable chess-piece silhouettes.
- Six Battle Queen identities with original crown emblems: Mahoraga, Saitama, Motoko Kusanagi, Griffith, Frieren and Nezuko Kamado. Each has a distinct passive trigger and named active skill.
- Battle Queen skills: Mahoraga's Adaptation Guard and Griffith's Eclipse Guard block one capture attempt against the Queen; Saitama charges her next capture; Motoko overclocks her next Queen move; Frieren empowers the next non-Queen move; Nezuko empowers the next allied pawn-loss trigger. Passive energy gains are tied to each character's own trigger. Battle Mode keeps ordinary piece movement, check and turn order intact. Classic Mode has none of these effects.
- Theme-specific, lightweight capture cinematics, charged-skill feedback and character aura effects.
- Automated chess-rule, style and ability tests; CI runs a full dependency audit, tests and production build.

## Release scope
- Classic Mode and the bot work locally without an account or paid API.
- Friend Rooms require internet access and use the public PeerJS signaling service to establish a direct WebRTC connection. Gameplay data is sent peer-to-peer after connection; availability depends on the public signaling service and network/NAT conditions. The host plays White and the guest plays Black. Share the complete room ID only with the intended friend; anyone with that ID may attempt to join.
- Complete classic chess rules are handled by chess.js, including castling, en passant, promotion, checkmate and draw conditions.
- Classic Mode uses official chess rules without tactical abilities.
- Battle Mode adds a character-specific Queen energy system and one-use Queen capture guards; this is deliberately separate from Classic Mode.
- The current game, theme, board orientation and ability state are saved in the browser's local storage. Player statistics, hero XP, mastery and achievements are also stored locally; no account or analytics service is used. PGN is used for portable game records.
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

## Playing with a friend
1. Both players open the game while connected to the internet.
2. The host selects **Create room** and shares the full room ID using **Copy room code**.
3. The friend pastes the ID and selects **Join**. The host is White; the friend is Black.
4. Keep the game open while connected. If the public PeerJS signaling service or a network blocks WebRTC, the room may fail to connect.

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
4. Classic Mode must always preserve official chess rules. Tactical Queen powers are available only after the player explicitly selects Battle Mode.
5. Keep effects brief and mobile-performance aware; avoid heavyweight animation dependencies.

## Development roadmap
- [x] Mobile-first playable classic chess foundation
- [x] Six theme data sets, original anime-inspired Queen portrait art, and individual ability concepts for six piece types
- [x] Ability charge and capture-effect foundation
- [x] Automated rule/style tests and CI workflow
- [x] Original custom SVG piece artwork that retains classic silhouettes and style-specific engravings
- [x] Six character-led Battle Queens with original crown emblems, individual passive triggers and active skills
- [x] Automatic YARO BOT opponent enabled by default, with three difficulty levels and explicit Off option
- [x] Friend room invitations and peer-to-peer game-state synchronization
- [x] Battle Mode cinematic Queen skill and capture effects
- [x] Six distinct lightweight CSS arenas, capture bursts and skill-charge feedback
- [x] Local game/theme save and restore
- [x] PGN import and export
- [x] Move history and pawn promotion choices
- [x] Live status announcements, screen-reader square labels, visible check indicator and reduced-motion support
- [x] Installable PWA manifest, original app icon and offline shell caching
- [x] Player profile, local match statistics and recent results
- [x] Match completion screen, one-tap rematch and quick move review
- [x] Six-hero collection, local XP, mastery and achievements
- [x] Friend chat and retry controls
- Future expansion: matchmaking, spectator mode, more Battle Queen characters and advanced engine analysis.

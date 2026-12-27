# YARO CHESS

A mobile-first chess game built around classic chess rules and a multiverse style system.

## Current implementation
- Legal chess movement, captures, check/checkmate/draw detection through chess.js.
- Responsive local two-player board with new game, undo and board flip.
- Tactical move hints powered by the offline YARO BOT search; suggested origin and destination squares are highlighted without changing the position.
- YARO BOT positional evaluation considers passed and doubled pawns, isolated pawns, open rook files, bishop pairs, piece centralization and king pawn shields while retaining strict mobile-safe search budgets.
- Immersive chess-board view with native fullscreen where supported, a fixed-screen fallback, Escape-to-close behavior and landscape-friendly PWA orientation.
- Hint guidance uses distinct origin/destination highlights, cancels stale calculations after position changes and is disabled when it is not the local player's turn in a Friend Room.
- Bot search respects drawn and finished positions, including insufficient material and the fifty-move rule; its bounded node budget is shared fairly across candidate moves and it checks legal evasions at the search horizon.
- End-of-match result panel with one-tap rematch; friend-room rematches are host-authoritative.
- Local quick move review with best/good/inaccuracy/mistake/blunder estimates for up to 40 plies. It is a lightweight one-ply heuristic, not a tournament-grade engine verdict.
- Player profile, recent match history, win rate, streaks and Bot/Friend/Local splits stored only in local storage, with bounded UTF-8 storage size and record-field validation.
- Six-hero Queen collection with per-style mastery, local XP/levels and match-based achievements.
- Three rotating daily quest objectives (finish any match, complete a Battle match, or complete a Friend Room match), calculated against the device's local calendar day.
- Friend-room chat with message length limits, UTF-8 payload byte caps, incoming message burst throttling, isolated state listeners, safe text rendering and retry controls for interrupted connections.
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
- [x] Immersive fullscreen chess board, portrait/landscape PWA support and clear move-hint overlays
- [x] Player profile, local match statistics and recent results
- [x] Match completion screen, one-tap rematch and quick move review
- [x] Six-hero collection, local XP, mastery and achievements
- [x] Rotating daily quests with local-date progress tracking
- [x] Friend chat and retry controls
- Future expansion: spectator mode, more Battle Queen characters and advanced engine analysis. Public Quick Match client and Cloudflare Durable Object Worker are implemented; matchmaking becomes available after the Worker is deployed and its URL is supplied as `VITE_MATCHMAKING_URL` during the frontend build.


## Player guide

### Start a match
- **Classic** is the standard chess experience. Legal moves, check, checkmate, castling, en passant, promotion and draw rules are handled by the chess rules library.
- **Battle** is an optional rules layer with character skills and energy. It does not replace the movement rules of chess.
- **YARO Bot** is enabled at Normal difficulty when a new local match starts. Choose Easy, Normal or Hard, or switch it Off for a two-player local board. The Bot recognizes finished and drawn positions, including insufficient material and the fifty-move rule.
- Select an arena before the match. The selected arena determines the board palette, atmosphere, piece details and Queen identity.

### Read the board
- Select one of your pieces to reveal legal destinations. Empty legal squares use a dot; occupied capture squares use a ring.
- The selected square, previous move and check status use separate visual treatments.
- Use **Flip** to rotate the board without changing whose turn it is.
- Use **FULL SCREEN** to expand the board across the display. Use **CLOSE BOARD** or Escape to return. Supported browsers enter native fullscreen; other browsers use an in-page immersive fallback.
- Rotate the phone to landscape for a wider board when playing in fullscreen. The installed PWA allows both portrait and landscape orientations.
- Use **Hint** for a suggested move. The source square and destination square receive different highlights; a hint never moves a piece. Hints are unavailable while the opponent controls the turn in a Friend Room.
- Use **Undo** in a local match to take back the latest move. Undo is unavailable in an active Friend Room so both players keep the same position.
- When a pawn reaches the last rank, choose Queen, Rook, Bishop or Knight in the promotion dialog.

### Battle skills
Battle skills are character-specific and are deliberately unavailable in Classic Mode. The active Queen identity is tied to the selected arena. Skill charge, passive triggers and defensive Queen guards are shown in the Battle panels. Read the current skill description before activating it; a skill may prepare a later move rather than immediately change the board.

### Friend Rooms
- Create a room on the host device and share the complete invite code privately.
- The host plays White and the guest plays Black. The guest joins by entering the full code.
- Keep both browser tabs open while playing. The connection uses PeerJS signaling and WebRTC; restrictive networks, browser suspension or unavailable public signaling can interrupt a room.
- Retry is available after a connection failure. Leaving a room returns the device to local play.
- Invite codes are checked for a safe format and reasonable length before a connection is attempted.
- Room chat is limited to 500 characters per message and incoming chat bursts are throttled to protect mobile responsiveness. Do not share invite codes publicly: anyone who obtains a valid code may attempt to join.

### Profile, collection and review
- Match records, recent results, XP, hero mastery and achievements are stored locally in the browser on the device used to play.
- The profile keeps a bounded recent history; it is not a cloud account and does not automatically synchronize between devices.
- Use **Export profile backup** to save match history as a JSON file. **Restore profile backup** validates the file (including a 4 MB UTF-8 size limit) and asks before replacing the current profile. Keep a copy outside the browser; profile backups contain match records and PGNs, not the active board state.
- **Quick Move Review** evaluates up to 40 plies with a lightweight local one-ply estimate. Grades are guidance, not a claim of perfect engine analysis or tournament-level accuracy.
- PGN is the portable record for a complete game. FEN copies only the current board position. Use **Share PGN** to send the game file through Android's system share sheet when supported; otherwise it downloads the same file.
- Resetting statistics clears the local profile history and its derived collection progress. Export a PGN first if you want to keep a particular game.

## Mobile interaction and accessibility
- The board remains the primary play surface and scales as a square within the available screen width.
- Controls wrap into compact rows on narrow screens; secondary panels are constrained to the same content width.
- Keyboard users receive visible focus indicators. Board squares are real buttons with square names and piece labels for assistive technology. Focus stays on the active control or square when the interface refreshes after a move or action.
- Move status and incoming chat use live regions where appropriate.
- Reduced-motion preferences disable or minimize cinematic effects. Core gameplay does not depend on animation.
- The interface uses system fonts and CSS effects rather than heavyweight animation libraries to keep the install small and responsive.

## Data and privacy notes
- The local game save, profile history and collection progress use browser local storage. Clearing site data or changing browsers can remove that information.
- There is no sign-in, cloud profile, analytics account or paid AI API in the local chess and Bot flow.
- Friend Rooms exchange game snapshots, moves and chat with the connected peer. A room code is a bearer invite; share it only with the intended opponent.
- Do not treat local storage as encrypted or as a secure vault for private information.

## Known limitations
- The Bot is an offline chess opponent with finite search difficulty, not a grandmaster-strength engine.
- Quick Move Review is intentionally approximate and capped to protect mobile responsiveness.
- Friend Room availability depends on internet connectivity, public PeerJS signaling and WebRTC network compatibility.
- Match history and collection progress are device-local. There is currently no account-based backup or cross-device sync.
- The PWA offline shell is cached after a successful first load; Friend Rooms still require a working internet connection.


## Public matchmaking service (optional, free tier)
Public matchmaking uses a Cloudflare Worker and a SQLite-backed Durable Object queue. The queue only exchanges temporary PeerJS IDs and the selected Classic/Battle mode; chess moves continue peer-to-peer through the existing Friend Room connection. Queue tickets expire after two minutes and are cancelled when a player leaves. Local play and manual Friend Rooms work without this service.

To activate **QUICK MATCH** and publish the game in one release:
1. Use a Cloudflare account on the Workers Free plan.
2. In GitHub, open **Settings → Secrets and variables → Actions** and add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Do not put either value in source code or chat.
3. Create a Cloudflare API token with **Workers Scripts: Admin** (needed to create the first Worker) and **Cloudflare Pages: Write** on the intended account. The Worker is configured to use a public `workers.dev` address; if the account has not chosen its `workers.dev` subdomain yet, set it once in Cloudflare Dashboard → **Workers & Pages** → **Change** next to **Your subdomain**. Once the Worker exists, its ongoing deployments can use a narrower Workers Editor token if the workflow is adjusted.
4. Open **Actions → Deploy YARO CHESS Production → Run workflow**. The workflow runs the release checks, deploys the SQLite-backed matchmaking Worker, verifies its health, creates the Pages project if needed, builds the frontend with the actual Worker URL, deploys the site, and checks the public app shell.
5. The production site is published at `https://yaro-chess-1511621442.pages.dev` after the first successful deployment. Future releases can use the same workflow.

The workflow is deliberately manual: a code push does not silently publish a production release. The Worker queue only exchanges temporary PeerJS IDs and the selected Classic/Battle mode; chess moves continue peer-to-peer through Friend Rooms. The service and static site are designed for Cloudflare's free tiers, subject to current account quotas and platform limits.

Cloudflare's current documentation lists SQLite-backed Durable Objects on Workers Free, with usage limits. Do not upgrade to a paid plan just for YARO CHESS. The app deliberately keeps Quick Match disabled until a real service URL is configured.

### Deploy the public matchmaking service
The repository includes a manual GitHub Actions deployment workflow at **Actions → Deploy YARO CHESS Matchmaking → Run workflow**. Before running it:
1. In Cloudflare, create an API token using the **Edit Cloudflare Workers** permission and scope it to the intended account.
2. In GitHub repository **Settings → Secrets and variables → Actions**, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Never commit either value to source code.
3. Run the deployment workflow manually. It deploys the Worker and checks its `/health` endpoint; the run summary reports the service URL.
4. Set `VITE_MATCHMAKING_URL` to that exact URL in the frontend's build environment, then rebuild and publish the frontend. The queue backend alone does not activate Quick Match in an already-published frontend. The current game build must be rebuilt with the Worker URL in `VITE_MATCHMAKING_URL`; after a failed public search, the Retry control repeats the public search rather than creating a manual Friend Room.

Cloudflare documents SQLite-backed Durable Objects as available on Workers Free; the free plan has usage limits (including request and storage allowances), so keep usage within those limits. No paid upgrade is required for initial deployment. See [Durable Objects limits](https://developers.cloudflare.com/durable-objects/platform/limits/) and [Cloudflare GitHub Actions setup](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/).

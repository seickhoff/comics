# Comic Book Collection Manager

A web app for organizing a comic book collection, with a desktop layout and an iPhone layout that behaves like a native app. Everyone signs in with a passkey and has one private collection, saved automatically and shared between their devices.

## Features

### Accounts and Saving

- **Passkey sign-in**: Face ID or Touch ID, with no passwords
- **Admins and members**: admins invite people, make other admins, and remove people. Each person has exactly one collection
- **Automatic saving**: comics, columns, sorting and settings save to the account as you change them. Filters stay on the device
- **Safe across devices**: a device with an out-of-date copy can't overwrite newer changes. It loads the newer copy and asks you to repeat your last change
- **Offline edits**: changes made without a connection are kept on the device and saved when it reconnects

### iPhone Layout

- Five tabs: Comics, Summary, Add, Heatmap and More
- Photograph a comic to use as its cover, cropped and straightened automatically
- Tap a comic to edit it, swipe left to delete, or tap Select to change several
- Light, dark or automatic appearance
- Runs full screen from the Home Screen: in Safari, tap Share, then **Add to Home Screen**

### Collection Management

- **Add to Collection**: Single entry or bulk add consecutive issues with automatic date increment
- **Edit & Delete**: Modify individual comics or batch-edit multiple selections
- **Smart Search**: Regex-powered filtering with AND/OR logic across all fields
- **Multi-Column Sorting**: Intelligent sorting that handles titles with "The" prefix
- **Versions**: Record how a copy was sold (newsstand or direct), its printing and its cover price, and split mixed copies into their own rows
- **Auto-Complete**: Field suggestions based on your existing collection
- **Creators**: Credit writers, artists, cover artists and others, and mark who did pencils, inks, colors, letters or editing when you know
- **Names**: Creators are kept as "Gene Colan" and sorted by last name. "Colan, Gene" is turned around when it is typed or imported

### Batch Operations

- Select and edit multiple comics simultaneously
- Merge common field values, leave mismatched fields unchanged
- Append or replace comments during batch updates
- Bulk delete selected items

### Reports & Visualization

- **Maintenance View**: Full table with filtering, sorting, and inline editing
- **Summary View**: Interactive statistics dashboard with clickable filtering
  - Most valuable comics, top writers, artists, and publishers
  - Title rankings by issue count
  - Collection breakdown by condition and decade
  - Click any item to instantly filter the maintenance view
- **Heatmap View**: Visual timeline of your collection by publication date
  - Interactive grid showing comics by month and year
  - Color intensity indicates collection density
  - Click any cell to filter by specific month/year
  - Identify gaps and collection patterns at a glance
- **Overstreet Report**: Professional valuation report grouped by Title → Publisher → Volume. Neighboring issues of the same value share a line. Differing copies of one issue each get their own, marked with what sets them apart: date, condition, printing or cover price
  - Annuals and other types follow the main run, and look-alike issues show their date or condition
  - Export to PDF via browser print functionality
  - Two-column format optimized for letter-sized paper

### Data Management

- Load collections from JSON files or clipboard
- Export collections with timestamped filenames
- Preview raw JSON data
- Column visibility controls (mobile and desktop)
- Exported files include settings, sorting and filters
- Configurable settings (cell sizes, colors, character limits)

## Tech Stack

- **React 19** with TypeScript
- **React Router** for navigation
- **Bootstrap 5** via react-bootstrap
- **Vite** for fast development and builds
- **Node 24, Express 5 and SQLite** for the API in `server/`
- **SimpleWebAuthn** for passkeys
- **Vitest** and Node's test runner, **ESLint** and **Prettier**
- **Vercel** hosts the web app and **Railway** hosts the API

## Getting Started

You need Node 24 (`nvm use` reads `.nvmrc`).

```bash
npm install
npm install --prefix server
npm run dev
```

This starts the web app on http://localhost:5181 and the API on port 8788. Both ports are fixed, because passkeys and invite links belong to the address. If a port is taken, `npm run dev` stops and says so.

### Create Your Local Account

```bash
npm run invite:admin --prefix server
```

Open the link it prints and create a passkey. Local accounts and collections live in `server/.data/comics.db`, separate from the live site.

### Settings

The API needs no configuration locally. To change a value, copy `server/.env.example` to `server/.env`.

| Variable             | Default                 | Purpose                                                                                                                     |
| -------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `PORT`               | `8788`                  | Port the API listens on. Railway sets its own                                                                               |
| `DATA_DIR`           | `./.data`               | Folder that holds `comics.db`                                                                                               |
| `APP_ORIGIN`         | `http://localhost:5181` | Address of the web app. Invite links start here and passkeys belong to its host. With `https`, the session cookie is Secure |
| `ADMIN_INVITE_TOKEN` | none                    | Opens the first admin's invite on a new deployment. At least 32 characters, and ignored once an admin exists                |

### Commands

- `npm run dev` - Run the web app and the API
- `npm test` - Run the web and API tests
- `npm run typecheck` - Check types in both
- `npm run lint` - Check code quality
- `npm run fix` - Auto-fix linting issues
- `npm run format` - Format code with Prettier
- `npm run build` - Build the web app for production
- `npm run preview` - Preview the production build (start the API separately)
- `npm run icons` - Redraw the app icons and splash screens

## Deployment

The web app is the Vercel project `comics`, at https://comics-vert.vercel.app. The API is the service `api` in the Railway project `comics`. `vercel.json` forwards `/api` to Railway, so the browser only ever talks to one address.

**Passkeys belong to `comics-vert.vercel.app`.** They don't work on Vercel's preview addresses, and moving to another domain means everyone has to make a new one.

### Web App

Vercel deploys every push to `main`.

### API

`.railway/railway.ts` describes the service, its volume and its variables. The service sleeps when nobody is using it, so the first request after a break takes a little longer. Pushing to GitHub does not deploy the API.

```bash
railway link --project comics --service api          # once per computer
railway up server --path-as-root --service api --ci  # deploy the code
railway config plan                                  # preview changes to railway.ts
railway config apply                                 # apply them
```

When a change touches both, deploy the API first.

### First Admin on a New Deployment

1. Set the secret: `openssl rand -hex 32 | tr -d '\n' | railway variable set ADMIN_INVITE_TOKEN --stdin --service api`
2. Deploy the API.
3. Open `https://comics-vert.vercel.app/join/<token>` within 7 days and create your passkey.
4. Load your existing collection's JSON file: **File** on desktop, **More → Import** on iPhone.

The token stops working once an admin exists.

### People and Devices

- **Invite someone**: use **Account** on desktop, or **More → People** on iPhone. The link works once, for 7 days.
- **Add a device**: devices that share your iCloud Keychain already have your passkey. For others, use **Account → Add another device**.
- **Someone lost their passkey**: an admin can make them a new passkey link.

### Backup and Restore

Each person can export their collection as a JSON file and import it again. Importing replaces the current collection.

To back up every account and collection, use Railway's backups for the `comics-data` volume.

## Data Format

Collections are stored as JSON arrays with the following structure:

```json
[
  {
    "title": "The Amazing Spider-Man",
    "publisher": "Marvel",
    "volume": "1",
    "issue": "1",
    "type": "",
    "distribution": "Newsstand",
    "printing": "1st",
    "coverPrice": "0.12",
    "coverCurrency": "USD",
    "month": "03",
    "year": "1963",
    "quantity": 1,
    "value": "500000.00",
    "condition": "VF",
    "creators": [
      { "name": "Stan Lee", "role": "WRITER" },
      { "name": "Steve Ditko", "role": "PENCILER" },
      { "name": "Steve Ditko", "role": "INKER" }
    ],
    "comments": "First appearance"
  }
]
```

### Version Fields

All four are optional, and hidden in the desktop table until you turn their columns on.

| Field           | Values                                                           |
| --------------- | ---------------------------------------------------------------- |
| `distribution`  | `Newsstand`, `Direct`, `Whitman` or `Other`                      |
| `printing`      | `1st` to `10th`, `Reprint` (number unknown) or `Diamond reprint` |
| `coverPrice`    | The price on the cover, such as `0.35`                           |
| `coverCurrency` | `USD`, `CAD`, `GBP` or `AUD`. `USD` when there is only a price   |

### Creators

Each credit is one person and one role, so someone who did two things has two credits.

| Role                                      | Shown under   |
| ----------------------------------------- | ------------- |
| `WRITER`                                  | Writers       |
| `ARTIST`, `PENCILER`, `INKER`             | Artists       |
| `COVER_ARTIST`                            | Cover artists |
| `COLORIST`, `LETTERER`, `EDITOR`, `OTHER` | Other credits |

`ARTIST` means the specific job isn't known. It doesn't mean penciler. Files with the older `writer` and `artist` lists still import, as `WRITER` and `ARTIST`.

### Covers

A comic's optional `coverId` is its issue number in the [Grand Comics Database](https://www.comics.org). The API serves the picture from `DATA_DIR/covers/<coverId>.webp` to signed-in members. Pictures aren't part of the collection or its exports. Changing a comic's issue number removes its `coverId`.

On iPhone, **Take Photo** in the comic form makes a cover from your own copy. The app finds the comic's corners, straightens it, and lets you rotate it or fix the corners. It then sends an 800-pixel-wide JPEG of roughly 130 KB to `POST /api/covers`, which stores it as `DATA_DIR/covers/photo-<id>.jpg`. The comic's `coverId` becomes `photo-<id>`, and changing its issue number keeps it. Exports hold only the id, so back up the volume to keep the photos themselves.

### Grade Codes

- **MT** - Mint
- **NM** - Near Mint
- **VF** - Very Fine
- **FN** - Fine
- **VG** - Very Good
- **GD** - Good
- **FR** - Fair
- **PR** - Poor

## Project Structure

```
server/src/
├── accounts/         # People, invites, passkeys and sessions
├── collections/      # One collection per person
├── shared/           # What both use
├── infrastructure/   # SQLite, Express, WebAuthn and configuration
├── composition.ts    # Wires everything together
└── main.ts           # Starts the API

src/
├── account/          # Signing in, invites and people
├── collection/       # Loading, saving, importing and exporting
├── comics/           # Searching, filtering, statistics and the comic form
├── mobile/           # The iPhone layout
├── infrastructure/   # HTTP, browser storage, passkeys and sharing
├── shared/           # What the features have in common
├── composition.ts    # Wires everything together
└── pages/, components/, context/, hooks/, utils/   # The desktop layout

test/                 # Web app tests
.railway/             # Railway configuration
```

Inside a feature, dependencies point inward: `ui` and `infrastructure` → `adapters` → `application` → `domain`. ESLint enforces that, along with short functions and no magic numbers (`eslint.clean-code.js`). Colors, sizes and durations for the iPhone layout are named in `src/styles/theme.css`, and a test rejects raw values elsewhere. The older desktop screens aren't held to all of these rules yet.

## Usage Tips

### Bulk Add Comics

1. Fill in comic details including Title, Publisher, Volume, Issue, Month, and Year
2. The "End Issue" field enables after filling Issue, Month, and Year
3. Enter an ending issue number to create all comics in the range
4. Dates auto-increment (month/year roll over when reaching 13)

### Batch Editing

1. Select multiple comics using checkboxes
2. Click "Edit Selected"
3. Modify any fields - empty fields = no change
4. Use the append option for comments to add notes without replacing existing text

### Smart Filtering

- Use regex patterns for advanced searching (e.g., `Spider.*Man`)
- Toggle AND/OR logic for combining multiple filters
- Filter any visible column in real-time

### Interactive Exploration

**Summary Page:**

- Click any writer, artist, or publisher name to see all their comics
- Click a title to view all issues in your collection
- Click a decade or condition to filter by those criteria
- Click a specific comic to view that exact issue

**Heatmap Page:**

- Click any month/year cell to view all comics published in that period
- Visual heat intensity shows collection density (darker = more comics)
- Quickly spot gaps or heavy collection periods

All interactive filters automatically navigate to the Maintenance view with appropriate filters applied.

## License

MIT

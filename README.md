# Gagan's Diary

A poetry website with a diary-like UI, fluid page-turning animations, mood-based themes, and an admin dashboard for live editing and content management.

## Tech Stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS v3
- **Animations:** react-pageflip, framer-motion, @tsparticles
- **Auth:** JWT (jose) — single admin user
- **Storage:** Local JSON files **or** MongoDB (configurable via env)
- **Node:** v20.18.0+

---

## Project Structure

```
gagan-diary/
├── data/                       # JSON data files (STORAGE_MODE=json only)
│   ├── diaries.json
│   ├── reviews.json
│   ├── messages.json
│   └── settings.json
├── src/
│   ├── app/                    # Next.js pages & API routes
│   ├── components/             # React components
│   └── lib/
│       ├── auth.ts             # JWT auth
│       ├── slugify.ts          # URL slug utility
│       └── store/
│           ├── types.ts        # TypeScript interfaces
│           ├── store.ts        # DataStore interface
│           ├── index.ts        # Store factory (picks json or mongodb)
│           ├── json-store.ts   # JSON file implementation
│           ├── mongo-store.ts  # MongoDB implementation
│           ├── mongo-models.ts # Mongoose schemas
│           └── mongo-connection.ts
├── .env.local                  # Your env variables (not committed)
├── .env.example                # Template — copy this
├── Dockerfile
├── docker-compose.yml
├── next.config.js
└── package.json
```

---

## What to Copy vs What Gets Downloaded

When moving to another computer or deploying:

### COPY these (your source code):

```
src/                    # All source code
data/                   # JSON data (your poems, reviews, messages, settings)
public/                 # Static assets (if any)
.env.example            # Env template
package.json            # Dependency list
package-lock.json       # Exact dependency versions
tsconfig.json
tailwind.config.ts
postcss.config.js
next.config.js
Dockerfile
docker-compose.yml
.dockerignore
.gitignore
README.md
```

### DO NOT copy (auto-generated, re-downloaded):

```
node_modules/           # → recreated by `npm install`
.next/                  # → recreated by `npm run build`
next-env.d.ts           # → recreated by Next.js
*.tsbuildinfo           # → recreated by TypeScript
```

### If using Git (recommended):

```bash
git clone <your-repo-url>
cd gagan-diary
npm install              # downloads node_modules
cp .env.example .env.local   # then edit with your values
npm run dev              # start dev server
```

---

## Environment Variables

Create `.env.local` by copying `.env.example`:

```bash
cp .env.example .env.local
```

| Variable           | Values                              | Required    |
| ------------------ | ----------------------------------- | ----------- |
| `STORAGE_MODE`     | `json` or `mongodb`                 | Yes         |
| `MONGODB_URI`      | MongoDB connection string           | If mongodb  |
| `ADMIN_USERNAME`   | Admin login username                | Yes         |
| `ADMIN_PASSWORD`   | Admin login password                | Yes         |
| `JWT_SECRET`       | Long random string for JWT signing  | Yes         |
| `MONGO_ROOT_USER`  | MongoDB root username (Docker only) | Docker only |
| `MONGO_ROOT_PASS`  | MongoDB root password (Docker only) | Docker only |

---

## Running Locally (Without Docker)

### Option 1: JSON storage (no database needed)

```bash
npm install
```

Set `.env.local`:
```env
STORAGE_MODE=json
ADMIN_USERNAME=gagan
ADMIN_PASSWORD=your-password
JWT_SECRET=your-secret-key-at-least-32-chars
```

```bash
npm run dev
```

Open http://localhost:3000

### Option 2: MongoDB storage

Install and start MongoDB locally, or use MongoDB Atlas.

```bash
npm install
```

Set `.env.local`:
```env
STORAGE_MODE=mongodb
MONGODB_URI=mongodb://localhost:27017/gagan-diary
ADMIN_USERNAME=gagan
ADMIN_PASSWORD=your-password
JWT_SECRET=your-secret-key-at-least-32-chars
```

```bash
npm run dev
```

The app auto-creates collections and indexes on first request.

---

## Running with Docker

### JSON mode (no MongoDB container):

```bash
docker compose --profile json up --build
```

This starts only the app on port 3000 using JSON files. The `data/` folder is mounted as a volume so your data persists.

### MongoDB mode (app + MongoDB):

```bash
docker compose --profile mongodb up --build
```

This starts:
- MongoDB 7 on port 27017 (data persisted in a Docker volume)
- The app on port 3000, connected to MongoDB

### Custom credentials with Docker:

Create a `.env` file in the project root (Docker reads this automatically):

```env
ADMIN_USERNAME=gagan
ADMIN_PASSWORD=my-secure-password
JWT_SECRET=my-long-random-secret-key
MONGO_ROOT_USER=gagan
MONGO_ROOT_PASS=my-mongo-password
```

Then run:
```bash
docker compose --profile mongodb up --build
```

### Stop everything:
```bash
docker compose --profile mongodb down       # keeps data
docker compose --profile mongodb down -v    # deletes MongoDB volume too
```

---

## MongoDB Schemas

When using `STORAGE_MODE=mongodb`, these collections are created automatically:

### `diaries`
| Field          | Type   | Description                       |
| -------------- | ------ | --------------------------------- |
| `diaryId`      | String | Unique ID (UUID)                  |
| `slug`         | String | URL slug (unique, indexed)        |
| `title`        | String | Display title                     |
| `description`  | String | Short description                 |
| `defaultTheme` | String | Default theme ID                  |
| `activeVersion`| String | `live` / `backup` / `previous`    |
| `createdAt`    | Date   | Auto-managed                      |
| `updatedAt`    | Date   | Auto-managed                      |

### `poems`
| Field          | Type   | Description                          |
| -------------- | ------ | ------------------------------------ |
| `poemId`       | String | Unique ID (UUID, indexed)            |
| `diarySlug`    | String | Parent diary slug (indexed)          |
| `diaryId`      | String | Parent diary ID                      |
| `versionKey`   | String | `live` / `backup` / `previous`       |
| `title`        | String | Poem title                           |
| `titleHindi`   | String | Optional Hindi title                 |
| `tag`          | String | URL slug for poem                    |
| `content`      | String | Poem content (supports `**bold**`)   |
| `language`     | String | `hindi` / `english`                  |
| `textAlign`    | String | `left` / `center` / `right`          |
| `defaultTheme` | String | Default theme for this poem          |
| `order`        | Number | Display order                        |
| `createdAt`    | Date   | Auto-managed                         |
| `updatedAt`    | Date   | Auto-managed                         |

**Compound index:** `{ diarySlug: 1, versionKey: 1 }`

### `reviews`
| Field       | Type    | Description                    |
| ----------- | ------- | ------------------------------ |
| `reviewId`  | String  | Unique ID (UUID, indexed)      |
| `poetryId`  | String  | Associated poem ID (optional)  |
| `diarySlug` | String  | Diary slug (indexed)           |
| `author`    | String  | Reviewer name                  |
| `text`      | String  | Review text                    |
| `approved`  | Boolean | Admin approval status          |
| `createdAt` | Date    | Auto-managed                   |

**Compound index:** `{ diarySlug: 1, approved: 1 }`

### `messages`
| Field       | Type    | Description               |
| ----------- | ------- | ------------------------- |
| `messageId` | String  | Unique ID (UUID, indexed) |
| `message`   | String  | Anonymous message text    |
| `read`      | Boolean | Read status               |
| `createdAt` | Date    | Auto-managed              |

### `settings` (singleton)
| Field                 | Type    | Default         |
| --------------------- | ------- | --------------- |
| `key`                 | String  | `"site"` (unique) |
| `ruledPages`          | Boolean | `true`          |
| `defaultTheme`        | String  | `"night-stars"` |
| `allowUserThemeChange`| Boolean | `true`          |
| `fontFamily`          | String  | `"default"`     |
| `fontColor`           | String  | `"#2a1808"`     |
| `fontSize`            | String  | `"medium"`      |
| `pageColor`           | String  | `"#fefcf7"`     |
| `pageTitleColor`      | String  | `"#3a2010"`     |
| `coverStyle`          | String  | `"dark-leather"`|
| `ruleLineColor`       | String  | `"#64503c"`     |

---

## Deploying to Vercel

### With JSON (demo/testing — data resets on deploy):

1. Push code to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Set env variables: `STORAGE_MODE=json`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET`
4. Deploy

### With MongoDB Atlas (production — persistent data):

1. Create free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create DB user, whitelist `0.0.0.0/0` for Vercel
3. Get connection string: `mongodb+srv://user:pass@cluster.xxx.mongodb.net/gagan-diary`
4. Push code to GitHub, import on Vercel
5. Set env variables: `STORAGE_MODE=mongodb`, `MONGODB_URI=<connection-string>`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET`
6. Deploy

---

## Seeding Initial Data (MongoDB)

When switching from JSON to MongoDB, your existing JSON data won't auto-migrate. To seed the first diary in MongoDB, use the admin dashboard:

1. Start the app with `STORAGE_MODE=mongodb`
2. The app creates empty collections automatically
3. You need to insert the initial diary document manually via MongoDB shell or Compass:

```javascript
db.diaries.insertOne({
  diaryId: "1",
  slug: "gazal-e-gagan",
  title: "Gazal-E-Gagan",
  description: "A collection of heartfelt ghazals and poetry penned under the moonlit sky.",
  defaultTheme: "night-stars",
  activeVersion: "live",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

Then use the admin dashboard to add poems.

---

## Quick Setup on a New Computer

```bash
# 1. Clone
git clone <your-repo-url>
cd gagan-diary

# 2. Install
npm install

# 3. Configure
cp .env.example .env.local
# Edit .env.local with your values

# 4. Run
npm run dev
```

Or with Docker:

```bash
git clone <your-repo-url>
cd gagan-diary
cp .env.example .env

# JSON mode:
docker compose --profile json up --build

# MongoDB mode:
docker compose --profile mongodb up --build
```

---

## Build for Production (without Docker)

```bash
npm run build
npm start
```

---

## Troubleshooting

| Problem | Solution |
| ------- | -------- |
| `EPERM` on `.next/trace` | Stop dev server, delete `.next/`, restart |
| `JWT_SECRET not set` | Check `.env.local` exists with all required vars |
| MongoDB connection refused | Ensure MongoDB is running; check `MONGODB_URI` |
| Docker build fails | Ensure Docker Desktop is running; check `.dockerignore` |
| Data gone after Vercel deploy | Expected with `STORAGE_MODE=json`; use MongoDB for persistence |
| `MongoStore not found` | Ensure `mongoose` is installed: `npm install mongoose` |

---

## License

© Ankit Kumar Tiwari alias Gagan. All rights reserved.

Contact: ankitvit2024@gmail.com

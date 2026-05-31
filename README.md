# 🚀 TaskFlow: Real-Time Collaborative Board

Hey there! Welcome to TaskFlow. I built this project to solve a problem I've faced with a lot of existing task management tools: they either lack true real-time synchronization or they become bogged down with too many complex features. 

I wanted something clean, incredibly fast, and truly collaborative. With TaskFlow, when you drag a card to "Done", your teammates see it instantly. No refreshing required.

---

## 💡 Why I built this

I'm a big fan of event-driven architectures. While a simple CRUD app would have worked, I wanted to over-engineer the backend just a little bit to see how far I could push the real-time aspects while keeping the app snappy. 

Here's the stack I ended up going with:
- **Frontend**: React (Vite) + TailwindCSS + Redux Toolkit. I used `@hello-pangea/dnd` for the buttery smooth drag-and-drop.
- **Backend**: Node.js + Express.
- **Database**: PostgreSQL (via Prisma) for the source of truth.
- **Real-time**: Socket.IO for broadcasting state changes to all connected clients.
- **Event Bus & Auditing**: I wired up Kafka to publish task events, which are then consumed and written to MongoDB for a complete audit log.
- **Caching**: Redis caches the main task list to keep the initial load lightning fast.

It might sound like a lot for a task board, but it handles concurrent users beautifully.

---

## 🏗️ How it works under the hood

```
┌─────────────────────────────────────────────────────────────────────┐
│                         DOCKER NETWORK                               │
│                                                                      │
│  ┌──────────┐    HTTP/WS    ┌──────────────────────────────────┐    │
│  │ Frontend │ ─────────────▶│           Backend (Express)       │    │
│  │  React   │               │  ┌────────┐ ┌──────┐ ┌───────┐  │    │
│  │  Vite    │               │  │ Auth   │ │Tasks │ │Socket │  │    │
│  │ Tailwind │               │  │ Module │ │Module│ │  .IO  │  │    │
│  └──────────┘               │  └────────┘ └──────┘ └───────┘  │    │
│                              │       │          │                │    │
│                              │       ▼          ▼                │    │
│                              │  ┌──────────────────────────┐    │    │
│                              │  │  Redis ┆ Kafka ┆ Prisma  │    │    │
│                              │  └──────────────────────────┘    │    │
│                              └────────┬─────────┬───────────────┘    │
│                                       │         │                     │
│              ┌───────────────┐        │         │  ┌───────────────┐ │
│              │  PostgreSQL   │◀───────┘         └─▶│    Kafka      │ │
│              │  (Tasks/Users)│                     │  (task-events)│ │
│              └───────────────┘                     └───────┬───────┘ │
│                                                            │          │
│              ┌───────────────┐   ┌───────────┐   Consumer │          │
│              │    MongoDB    │◀──│  Consumer │◀───────────┘          │
│              │  (audit_logs) │   │  Service  │                       │
│              └───────────────┘   └───────────┘                       │
│                                                                       │
│              ┌───────────────┐                                        │
│              │     Redis     │ (Caches GET /api/tasks)              │
│              └───────────────┘                                        │
└──────────────────────────────────────────────────────────────────────┘
```

Whenever a task is updated (let's say you change its priority):
1. The backend updates PostgreSQL.
2. The Redis cache for the task list is invalidated.
3. An event is published to Kafka.
4. Socket.IO broadcasts the exact change to every other user looking at the board.
5. In the background, the Kafka consumer grabs the event and saves it to MongoDB for auditing.

---

## 🚀 Running it Locally

If you want to spin this up on your machine, I've made it as easy as possible using Docker.

**Prerequisites:** You'll need Docker and Docker Compose installed.

```bash
# 1. Clone it down
git clone <repo-url>
cd EdasTask

# 2. Fire it up
docker-compose up --build
```

That's it. Docker will spin up the database, Redis, Kafka, Zookeeper, the Node backend, and the Vite frontend. 
*Note: Give it a minute or two on the first run for Kafka to fully initialize and Prisma to run its migrations.*

Once it's up:
- **Frontend App**: `http://localhost:5173`
- **Backend API**: `http://localhost:3001`

### Developing without Docker (Bare Metal)

If you prefer to run the Node apps directly on your machine for easier debugging:

1. Install dependencies: `npm install`
2. Start just the infrastructure: `docker-compose up postgres redis mongodb zookeeper kafka -d`
3. Setup your environment variables: `cp .env.example apps/backend/.env`
4. Migrate the database: `cd apps/backend && npx prisma migrate dev`
5. Run the backend: `npm run dev:backend`
6. Run the frontend: `npm run dev:frontend`

---

## 🔐 Security & Auth

I didn't want to mess around with storing JWTs in `localStorage` (hello, XSS vulnerabilities), so I implemented HttpOnly cookies. When you log in, the backend sets a secure cookie that the browser automatically sends with subsequent requests. 

I also threw in `helmet.js` for some standard HTTP security headers and Zod for validating all incoming request payloads. 

---

## 🔮 What's next?

I'm pretty happy with where this is at, but if I get some free time on a weekend, I might add:
- **Workspaces/Rooms**: Right now everyone shares one global board. I'd love to add isolated team boards.
- **Task Comments**: Real-time chat inside the task modals.
- **Attachments**: Dragging and dropping images directly onto tasks (probably backed by S3).

Feel free to fork this, submit PRs, or just use it to manage your own projects. Let me know what you think!

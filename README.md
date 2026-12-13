# 🐝 BeeSwarmLive

> A full-stack community platform for Bee Swarm Simulator. Currently in active development.

**🌍 Live:** [bee-swarm-live-development.vercel.app](https://bee-swarm-live-development.vercel.app/)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS_4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![DaisyUI](https://img.shields.io/badge/DaisyUI-5-5A0EF8?logo=daisyui)](https://daisyui.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Auth.js](https://img.shields.io/badge/Auth.js-Google_OAuth-7c3aed?logo=auth0)](https://authjs.dev/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?logo=vercel)](https://vercel.com/)
[![Discord](https://img.shields.io/badge/Community-270k%2B%20Members-5865F2?logo=discord)](https://discord.gg/)

---

## Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [How Progression Works](#how-progression-works)
- [How Sign-In Works](#how-sign-in-works)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Roadmap](#roadmap)
- [Links](#links)

---

## About

**BeeSwarmLive** is a full-stack web platform serving the Bee Swarm Simulator community, one of the largest Roblox communities with over **270,000 Discord members**.

**The Problem:** Bee Swarm Simulator is a game with lots of depth, and progressing through it requires looking up many tutorials, which can take hours. Each tutorial is also not tailored to the user, as everyone has different stats, which adds to this extensive progression.

**Our Solution:** This platform provides players with live tools, game resources and community features in one centralised hub, where everything is specifically tailored to the user and their current in-game progression.

---

## Features

- 🧭 **Personalised progression:** tells each player their next gear goal based on what they already own
- 🔐 **Google sign-in:** saves a player's gear to their account so progress follows them across devices
- 🔴 Real-time in-game data and tracking
- 🗺️ Community resources: guides, references, and tools
- 📱 Mobile-first responsive design
- ⚡ Server-side rendering with Next.js App Router
- 🔗 Discord community integration

---

## Tech Stack

### Frontend
| | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| UI Components | DaisyUI 5 |
| Fonts | Google Fonts via `next/font/google` |

### Backend
| | Technology |
|---|---|
| Database | MongoDB |
| Authentication | Auth.js (NextAuth v5) with Google OAuth and the MongoDB adapter |
| API | Custom RESTful API routes (Next.js Route Handlers) |
| Hosting & Analytics | Vercel, Vercel Analytics |

---

## How Progression Works

Player progression is modelled as a **directed acyclic graph (DAG)**. Each node is a piece of gear (goal) a player can get (or a branched choice between several), and each edge points to the gears that unlock after it. Because everyone's stats differ, the platform works out each player's next goal from what they already own, instead of sending them to a one-size-fits-all tutorial.

### How gear is labelled

Every gear category (tool, bag, belt, boot, guard, mask) is stored as an **integer, where a higher number means better gear**. A player with `bag: 4` owns the Canister and everything below it in that category.

### Finding the next goal

1. Load the player's gear integers (falling back to defaults '0' if they aren't available).
2. Start at the first goal in the DAG and walk forward.
3. Skip goals the player has already completed (same IDs or less for other gears) and keep walking to the goals they unlock.
4. The first goal the player hasn't reached (greater than the ID for a specific gear) is their next goal.
5. `multichoice` nodes are never a goal themselves. They just branch into each option.

<details>
<summary><b>View the code: goalSystem.ts (trimmed)</b></summary>

```ts
// Higher integer = better gear. bag: 4 means the player owns the Canister (4)
// and everything below it.
const DEFAULT_GEAR: EquippedGear = { tool: 1, bag: 1, belt: 0, boot: 0, guard: 0, mask: 0 };

// Progression is a DAG. Each node is a Goal and each edge points to a next goal.
// "gear" nodes are one item to get, "multichoice" nodes branch into several paths.
const goalInfo: GoalShape[] = [
    { id: 1, type: "multichoice", description: "You can choose to get: Clipper or Backpack", nextGoalIds: [2, 3] },
    { id: 2, type: "gear", gearId: 3, gearCategory: "tool", description: "Clipper", nextGoalIds: [4] },
    { id: 3, type: "gear", gearId: 3, gearCategory: "bag", description: "Backpack", nextGoalIds: [4] },
    { id: 4, type: "gear", gearId: 4, gearCategory: "bag", description: "Canister", nextGoalIds: [6] },
    // ...
];

// A gear goal is done when the player's integer for that category
// is at least the goal's gearId.
function isCompleted(goal: Goal, playerGear: EquippedGear): boolean {
    if (goal.type === 'gear') {
        return goal.gearId != null && goal.gearCategory != null
            && playerGear[goal.gearCategory] >= goal.gearId;
    }
    return false;
}

// Walk forward through the DAG. Completed goals are skipped, and the first
// goal the player hasn't reached becomes their next goal.
export function traverseDAG(start: number, playerGear: EquippedGear): Goal {
    const visitedNode = new Set<number>();
    let assignedGoal!: Goal;

    function walk(goalId: number) {
        if (visitedNode.has(goalId)) return;
        visitedNode.add(goalId);

        const goal = goalMap.get(goalId);
        if (!goal) throw new Error(`Goal with id ${goalId} not found`);

        // multichoice nodes are never a goal themselves, so keep walking every branch
        if (goal.type === 'multichoice') {
            goal.nextGoal.forEach((next) => walk(next.id));
            return;
        }

        if (isCompleted(goal, playerGear)) {
            goal.nextGoal.forEach((next) => walk(next.id));
        } else {
            assignedGoal = goal;
        }
    }

    walk(start);
    return assignedGoal;
}
```

</details>

> Work in progress: bee-count goals and choosing the best branch at a multichoice node are still to come.

---

## How Sign-In Works

Players sign in with Google so their gear is saved to their account. Authentication is handled by **Auth.js**, with users and sessions stored in MongoDB.

```
Sign-in button ──► /api/auth/signin/google ──► Google login
                                                    │
Home page ◄── session cookie set ◄── /api/auth/callback/google ◄──┘
                  (session saved in MongoDB)
```

- [`auth.ts`](auth.ts) configures Auth.js: the Google provider, the MongoDB adapter and database sessions.
- [`app/api/auth/[...nextauth]/route.ts`](app/api/auth/[...nextauth]/route.ts) is a catch-all route that exposes every auth endpoint (`signin`, `callback`, `session`, `signout`, ...) under `/api/auth/*`.
- The `saveGear` and `fetchGear` API routes call `auth()` on the server, so a player can only read and write their own gear. Signed-out players get the default gear.

---

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/   # Auth.js endpoints (sign-in, callback, session)
│   │   ├── fetchGear/            # GET: the signed-in player's saved gear
│   │   └── saveGear/             # POST: save the signed-in player's gear
│   ├── Progression/              # Progression pages (Home, Gears, Overview)
│   ├── Servers/                  # Servers page
│   ├── components/               # Shared UI components
│   └── layout.tsx, page.tsx      # Root layout and landing page
├── lib/
│   ├── gear/                     # Gear data for each category
│   ├── progressionSystem/        # Goal DAG and traversal logic
│   └── mongodb.ts                # Shared MongoDB client
├── auth.ts                       # Auth.js configuration
└── DEPLOYMENT.md                 # Setup and deployment guide
```

---

## Getting Started

```bash
git clone <this-repo-url>
cd BeeSwarmLiveDevelopment
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

You'll need a MongoDB database and a Google OAuth client first. **See [DEPLOYMENT.md](DEPLOYMENT.md)** for the environment variables, Google OAuth setup and Vercel deployment.

---

## Roadmap

- [x] Gear-based progression goals
- [x] Google sign-in with saved gear
- [ ] Bee-count goals
- [ ] Choosing the best branch at multichoice nodes
- [ ] Hive combo optimiser
- [ ] Display/Share hives

---

## Links

- 🎮 **Game:** [Bee Swarm Simulator on Roblox](https://www.roblox.com/games/1537690962)
- 🌍 **Website:** [bee-swarm-live-development.vercel.app](https://bee-swarm-live-development.vercel.app/)

---

<p align="center">Built and maintained by Shopnil Rahman</p>


=======
# 🐝 BeeSwarmLive

> A full-stack community platform for Bee Swarm Simulator. Currently in active development.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![DaisyUI](https://img.shields.io/badge/DaisyUI-latest-5A0EF8?logo=daisyui)](https://daisyui.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Discord](https://img.shields.io/badge/Community-270k%2B%20Members-5865F2?logo=discord)](https://discord.gg/)

---

## About

**BeeSwarmLive** is a full-stack web platform serving the Bee Swarm Simulator community, one of the largest Roblox communities with over **270,000 Discord members**.

**The Problem:** Bee Swarm Simulator is a game with lots of depth, and progressing through it requires looking up many tutorials, which can take hours. Each tutorial is also not tailored to the user, as everyone has different stats, which adds to this extensive progression.

**Our Solution:** This platform provides players with live tools, game resources and community features in one centralised hub, where everything is specifically tailored to the user and their current in-game progression.

Work is ongoing.

---

## Tech Stack

### Frontend
| | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | DaisyUI |
| Fonts | Google Fonts via `next/font/google` |

### Backend
| | Technology |
|---|---|
| Database | MongoDB |
| API | Custom RESTful APIs |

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
## Features

- 🔴 Real-time in-game data and tracking
- 🗺️ Community resources: guides, references, and tools
- 📱 Mobile-first responsive design
- ⚡ Server-side rendering with Next.js App Router
- 🔗 Discord community integration


## Links

- 🎮 **Game:** [Bee Swarm Simulator on Roblox](https://www.roblox.com/games/1537690962)
- 🌍 **Website:** Testing Deployments Now Up on GitHub!

---

<p align="center">Built and maintained by Shopnil Rahman</p>

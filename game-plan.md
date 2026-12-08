# Agent game plan

## Stats
Health
Attack
Speed
Hunger

## Design summary

### Architecture
- About 6 Haiku agents play the characters, and one larger model, Sonnet or Opus, is the DM
- This will be a separate project, not part of WebEngine
- Code owns all game state, including the map, stats, inventory and day counter, so no model has to keep track of it
- The DM changes the world only through tool calls such as `roll`, `apply_damage`, `spawn`, `set_weather`, `grant_item` and `narrate`, and the engine checks each call
- Dice rolls use real randomness in code, and the DM sets the difficulty and decides what the result means

### Turn structure
- Each turn is one day, and all agents act at the same time from the same snapshot
- Dawn: the DM narrates and may trigger an event
- Talk: one round of messages, limited by distance so agents can whisper or shout
- Act: each agent submits one action as structured JSON
- Resolve: the engine applies simple actions, and the DM rules on unusual actions and conflicts
- Night: each agent writes a short journal entry that becomes its memory

### Actions
- A fixed set of verbs: move, gather, craft, build, give, attack, rest, say
- One freeform `attempt` verb, where the DM sets a difficulty and rolls
- Strict tool schemas, and an invalid action becomes `wait` with the reason shown to the agent next turn

### World and survival
- A small map so agents stay close together
- Space is a limited resource
- Needs that drop every day: hunger, warmth, health and morale
- Limited resources and seasons that get harder
- A shared goal that costs something, such as a signal fire or a raft before winter
- Light D&D-style stats and one special skill per character

### Information and memory
- Each agent sees only what its character perceives: tiles in view, what it heard and its own inventory
- Each agent has a private persona and a personal goal
- Memory is the agent's own nightly journal plus a rolling summary, and the full history is never sent

### Traitor role
- The traitor has a secret goal, such as sabotaging the shared project
- The traitor has a hidden sabotage action that the DM resolves with a stealth roll against anyone who could see
- The DM leaves partial clues instead of naming who did it
- Every few days the group votes and can exile someone, and exiling the wrong person helps the traitor

### DM as director
- The DM paces the game: it adds a threat when things are too calm and offers help when the group is falling apart
- It also controls NPCs and creatures

### Rendering
- Three.js only plays back the log and runs separately from the simulation
- The simulation writes one file per turn with the state snapshot, events, narration and speech
- The viewer animates movement, shows speech bubbles and a narration panel, and can scrub through turns
- Two viewing modes: watching live at a slow pace, and replaying afterward
- The viewer can play turns at a fixed pace a few turns behind the latest one to hide uneven batch timing

### Cost
- Keep costs low: use the Batches API for 50% off, and cache the fixed rules and system prompts
- Rough per-turn estimate: all 6 Haikus together about $0.003, a Sonnet DM about $0.03 to $0.06, an Opus DM about $0.08 to $0.12
- About $5 to $12 for a 100-day run with an Opus DM, before batching and caching discounts
- The simulation must not run in the browser, because that would expose the API key

### Decisions
- Firebase is out
- The game has a traitor role
- Space is a limited resource and agents stay close together
- The game can be watched live at a slow pace and replayed
- Low cost is the priority

### Open questions
- What "space as a finite resource" means: physical room such as limited shelter or a shrinking safe area, an outer-space setting with limited oxygen and rooms, or something else
- Whether spectators know who the traitor is
- Where the simulation runs: a local machine or a small always-on server
- Where turn logs are stored and served so other people can watch, now that Firebase is out
- The setting, and whether the DM steers toward a planned story or improvises
- Whether DM rulings and agent actions use the stats listed above

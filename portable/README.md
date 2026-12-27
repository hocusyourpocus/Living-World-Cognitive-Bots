# Take the decision engine into another game

Copy this folder or extract the portable ZIP. Open **index.html** in a current browser to run Relay 9 offline. All scripts are local. Reloading the page resets the station. The save button demonstrates a JSON round trip in memory.

For a console run, use Node.js 24 in this folder.

```sh
node relay.js
node --test test.cjs
```

For your own project, take **living-world.js** and [LICENSE](LICENSE). The bundle exposes the four original v1.6 modules through CommonJS or the browser global `LivingWorld`. It needs no external packages, accounts or game installation. The station is a new example. Its crew, objectives and scoring inputs are editable in [relay.js](relay.js).

## Your first decision

Run this as a CommonJS script next to the bundle. In a browser, load `living-world.js` as a classic script and replace the first line with `const { LWMind: M } = LivingWorld;`.

```js
const { LWMind: M } = require('./living-world.js');
const pilot = M.create('station', 'pilot7', 19);
const job = {
  id: 'scan', motive: M.motives.indexOf('exploration'), utility: 20,
  allowed: true, access: true, safe: true, routeOpen: true,
  duration: 5, cost: 4, food: 0, ammo: 0
};
const view = {
  schema: 1, id: pilot.id, world: pilot.world, revision: 1, tick: 0,
  sessionEnd: 600, hp: 100, safeBoundary: true,
  available: 20, reserve: 10, food: 0, foodMin: 0, ammo: 0, ammoMin: 0,
  options: [job, {...job, id: 'dock', routeOpen: false}]
};
const plan = M.rank(pilot, view);
console.log(plan.action, plan.rejected); // scan, [['dock', 'route']]
const changed = {...view, revision: 2, options: []};
console.log(M.check(pilot, plan, changed, true)); // false
```

## Connect the engine to your world

1. **Identify the actor.** Call `create(world, id, seed)` once with stable keys and an unsigned 32-bit seed. Use short ASCII identifiers, starting with a letter or digit and at most 36 characters. Periods, underscores, hyphens and colons are allowed. Avoid inherited object property names. Keep display names separate. The seed, world and actor determine twelve motive weights. Relay 9 deliberately increases one weight per crew member to illustrate the differences.
2. **Build a fresh view.** Use integer seconds of active world time. Call `advance(actor, tick)` to decay mood as time passes. Supply a future session end, health on a 1–100 scale, reserves and up to 64 unique choices. Change the revision when facts affecting the choice change. Each choice has a motive index, utility from −100 to 100, nonnegative integer costs and duration, and explicit access, safety and route flags. Use zero for unused resources.
3. **Rank options.** An invalid snapshot can produce `null`. A valid view with no legal actions yields `action: null` and a retry time. Respect both. Review `rejected`, `options`, `factors` and `alternative` during development. Pass `{trace:false}` to omit the full lists. Scores rank choices within a view. They are neither probabilities nor confidence percentages.
4. **Check again at dispatch.** Resolve the action ID through your own trusted list. Rebuild the view, verify authority and call `check(actor, plan, freshView, authorized)` before starting. A normal proposal expires in at most ten active seconds. Reject changes to consent, ownership, funds or navigation even if a request has already been queued. The engine cannot perform pathfinding, charge an account or grant a reward.
5. **Report the outcome.** Only the host can establish success. Assign a stable event ID, increasing sequence number, tick, owner and world after the action resolves. Mark it verified only after checking the authoritative state. Feed the appropriate methods once. Update inventory, social state and the event log consistently. A request, an invitation and attendance are separate events.
6. **Persist.** Save the full resident, world clock, event counters and host-owned state together. Restore trusted data with `M.restore(saved, world, id)`. Reject an invalid save, discard stale proposals and rebuild any transient group coordination. Treat save integrity and concurrent writes as host responsibilities.

### How a choice changes

| Input | Effect in v1.6 |
| --- | --- |
| Access, risk, routes, supplies and consent | Remove ineligible options before scoring. Below 20 health or in danger, only valid retreats qualify. A retreat still needs a usable route. |
| Motives and goals | A matching primary goal adds 28 points. A secondary goal adds 7. Use `assign` for up to four goals and `receipt` with cumulative verified progress. |
| Mood, routine and learning | A failed route gets a 45-second cooldown. Observations lose confidence over 600 active seconds. A recent topic can still influence a choice for 900 seconds. |
| Group and equipment | Group choices require `group`, `consent` and `slot` set to true. Trust, organization and ready gear may raise scores. The host still enforces membership and item ownership. |
| Current work and variation | A legal commitment can hold an action until `commitUntil`. Small seeded score changes break up otherwise similar choices. |

**Try a controlled change.** Choose Sol and report a failure. The repair route closes temporarily, energy stays unchanged, and the next proposal explains the alternative. Reset and start a storm. Even an engineer with a strong repair preference must seek shelter. The switch affects all crew members, and reporting a successful return clears the storm.

### What to replace

| Module | Use directly | Supply or adapt in your game |
| --- | --- | --- |
| `LWMind` | Ranking, goals, mood, estimates, habits and restore | Legal actions, active clock, event ordering, execution and rewards |
| `LWHistory` | Recent facts, milestones, recall and equipment comparisons | Trusted events, visibility, ownership checks and wording |
| `LWGroups` | Directed relationship changes and partner selection | Store the returned changes only at the expected revision. The optional group coordinator has seven Living World activity IDs. Map or replace those for new activities. |
| `LWGP` | Spend limits and an optional toy ledger | Choose the unit. The station uses energy for the budget. Keep your own inventory and settlement rules. The reference ledger uses a 100 trillion unit cap. |

A farming simulation might map `routeOpen` to a usable bridge and `reserve` to seed kept for spring. A scheduling simulation might represent availability as a session window and a volunteer’s opt-in as consent. Keep the decisions explainable by tracing which constraint prevented a job and which event changed the next choice.

The earlier language engine and the Java server are separate from this kit. For non-JavaScript engines, expose the snapshot, proposal and event objects through a local JavaScript runtime or port those functions and compare seeded traces with the included tests.

## License

The code, example, tests and guide in this folder are available under the [MIT License](LICENSE). Include the notice when redistributing the kit or substantial portions of it.

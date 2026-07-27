# Product-led loops — engineered into the product

Marketing's job is partly to engineer growth loops into the product itself. PLG companies grow ~2× faster at the same ARR stage with ~40–60 % lower CAC. The fastest-compounding loops are PLG loops.

---

## The collaboration trigger

Anywhere two people would naturally use the product together, the invite has to be a **first-class action** — not a settings-page bury.

Examples:
- **Figma's "Share" button**: zero friction to add a collaborator; collaborator becomes a signup.
- **Calendly's "Share my link"**: every meeting scheduled is a brand impression on the invitee.
- **Slack's "Invite to workspace"**: invite UI in the main nav, not in admin settings.

For FamilyOs: artist profile sharing, collaborative playlists, co-release attribution — wherever two creators interact, the invite is the loop.

---

## The output-sharing trigger

Anywhere a user produces an artifact, the artifact should be naturally shareable AND should expose the brand to the viewer.

Examples:
- **Canva exports** with a small "Made with Canva" badge (toggleable).
- **Loom recordings** with the player UI surfacing the Loom brand.
- **Cal.com booking pages** with the Cal brand on the public URL.

For FamilyOs: artist profile public pages, release pages, "powered by FamilyOs" badge on embedded player.

---

## The "word of mouth on demand" trigger

At the moment of clear user delight (= moment of high NPS), prompt the share / referral. **Not earlier**; users who haven't reached value yet refuse and resent.

- **Detect the moment**: usage milestone, NPS survey ≥ 9, feature-completion event.
- **Prompt**: "Know someone who'd love this? Send them an invite — we'll add 1 month to both of your plans."
- **Measure**: invites sent per delight-moment, acceptance rate, the resulting LTV bump.

---

## Loop instrumentation

For each loop, instrument:
- **Loop input** — the action that triggers the loop (export, share, invite click, public page view).
- **Loop output** — new signups attributed to that input.
- **Cycle time** — time between input and the next-cycle input from the new user.
- **Gain coefficient** — output / input. > 1 is compounding.

Without instrumentation, "we have a PLG loop" is folklore.

---

## What to refuse

- **Forced invites at signup** ("invite 5 friends to continue"). Cheap signups, terrible retention, brand damage.
- **Pre-populating invite lists from contacts** without explicit consent. Privacy regulator territory.
- **Spammy referral emails** that look like the user sent them. Detected by inbox providers and humans; never use.
- **Always-on referral incentives** with no real product reason. Becomes a bounty for spammers; degrades the invite-as-recommendation signal.

---

## Common pitfalls

- Invite flow buried in Settings. Users never find it; loop has no input.
- "Powered by X" badge so loud it embarrasses the user. They strip it; loop has no output.
- Referral incentive that exceeds CAC. You're paying users to acquire users; the loop is a paid-acquisition channel in disguise.
- No analytics on the loop. "It feels like word of mouth" is not a metric.

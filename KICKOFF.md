# Kickoff prompt (paste this into Claude Code, started in this folder)

```
Read Brief.md in full, then Brief2.md. Brief.md is your complete build spec for the Shobha Sarees website. Brief2.md is background research: use its facts and ignore its conclusions about ownership.

Work fully autonomously, exactly as section 0 says. Don't ask me anything: decide, log the decision in docs/DECISIONS.md, and keep going. Write STORYBOARD.md, DECISIONS.md and MOTION_BIBLE.md first, then build milestones M1 to M7 in order. Run the checks after each one, fix what fails, commit, and continue. After every visual milestone, run the award self-review in section 12 and keep refining until every score is 8 or higher.

Do as much web research as you need: confirm the latest stable versions, study the motion references, and pick the best free-licence hero and mood photos. Run the catalogue import for real so the site ships with real saree imagery.

This must be the best saree website in India: cinematic, addictive and instant on a cheap Android phone. Don't stop until the definition of done in section 14 is met. Then print the handover summary and the owner's TODO checklist.
```

Tips
- Run it in a session with permission to edit files and run commands (auto-accept mode), so it doesn't stop to ask.
- If the session gets cut off, start a new one and say: "Continue building from Brief.md. Check git log and docs/ to see where you stopped."
- Preview on your phone: run `npm run dev -- --host` and open the "Network" URL on a phone on the same Wi-Fi.

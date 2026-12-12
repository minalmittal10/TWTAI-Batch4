# Module 3: Prompt Engineering for Documentation Professionals
## 🔵 Beginner Level

**Duration:** 2 hours | **Prerequisite:** Modules 1–2 | **Tech Writer's Tribe**

**Companion doc:** [WORKSHOP.md](./WORKSHOP.md) — extended hands-on exercises for VS Code, Cursor, and Claude Code

---

## What This Level Means

**Beginner** means you understand AI and MCP conceptually and are now ready to *build*. This module is where you write your first Agent Skill. You'll leave with a working, reusable tool you can use on Monday morning.

### Beginner Learning Objectives

By the end of Module 3, you will be able to:
- Name the five elements of an effective prompt and apply each one
- Explain where skills live and how scope (project or personal) affects sharing
- Create a working skill from scratch using the RTCCO framework
- Test and iterate on a skill until it produces consistent, useful output
- Use `skill-creator` to scaffold or refine a skill

---

## Recap and Homework Share (10 min)

> "Show us the documentation task you picked. What does 'done well' look like for that task?"

3–4 participants share. The class identifies which elements of the RTCCO framework are already present in their descriptions. (Most writers naturally include Role and Task. Few include Constraints or Output Format — yet.)

That paragraph you wrote for homework is the seed of the skill you'll build later in this module.

---

## The Prompt-to-Skill-to-Agent Spectrum (5 min)

```
Simple ──────────────────────────────────────────────── Complex

One-off Prompt           Skill (Reusable)           Agent (Autonomous)

"Fix this typo"          /check-api-doc             Full automation
                         (your checklist,           (discovers + validates
                          every time)                + fixes + publishes)

Low effort               Medium effort              High capability
Zero reuse               High reuse                 Needs oversight
Inconsistent             Consistent                 Most powerful
```

**Your goal this module:** Move one concrete task from "one-off prompt" to a reusable skill.

You are not building agents or MCP servers yet — that's Modules 6–7. Skills are the sweet spot right now: low barrier, high reuse, and they leverage the documentation expertise you already have.

---

## Prompt Engineering Fundamentals (25 min)

### The RTCCO Framework

Every effective prompt for documentation work contains five elements:

| Element | What It Does | Weak Example | Strong Example |
|---------|-------------|--------------|---------------|
| **R**ole | Sets the AI's perspective and expertise | *(missing)* | "You are a senior technical editor specializing in API documentation" |
| **T**ask | What the AI should do | "Review this" | "Review this API endpoint doc for completeness and style" |
| **C**ontext | Background the AI needs | *(missing)* | "Our audience is junior developers. We follow the Google Developer Style Guide." |
| **C**onstraints | Boundaries and rules | *(missing)* | "Do NOT modify code samples. Flag issues in prose only." |
| **O**utput format | How the result should look | *(missing)* | "Output a markdown table: Issue \| Location \| Severity \| Fix" |

> **🔵 Beginner Tip:** Most beginners skip Context and Output Format. Those two elements are what make the difference between "interesting AI response" and "consistently useful AI output."

### Prompt Quality Comparison

**Weak prompt (no RTCCO):**
```
Review this file.
```

**Better prompt (partial RTCCO — Role + Task):**
```
You are a technical editor.
Review this API documentation for completeness.
```

**Strong prompt (full RTCCO):**
```
You are a senior technical editor with 10 years of experience writing API 
documentation for developer audiences.

Review this API endpoint documentation for completeness.

Context: Our readers are primarily junior developers. We follow the Google 
Developer Style Guide. Code samples are written by engineers and should not 
be modified.

Check for these required sections:
1. Endpoint description (what it does, when to use it)
2. Authentication requirements
3. Request parameters (name, type, required/optional, description)
4. Response format (fields, types, descriptions)
5. Error codes (code, meaning, resolution)
6. A working example (request + response)

Constraints:
- Do NOT modify code samples
- Do NOT add sections — only report on what is present or missing

Output format:
| Section | Status | Finding | Recommended Fix |
|---------|--------|---------|----------------|
```

Ask yourself: which version would you trust on a real doc review?

---

## What Agent Skills Are (5 min)

An **Agent Skill** is a reusable set of instructions stored as a markdown file. When you run `/skill-name`, or when Claude decides the skill fits your request, the skill's content is added to the conversation as instructions — giving the AI a specialized persona and checklist for that task. (Claude Code used to call these *custom slash commands*. Commands are now part of skills, and `.claude/commands/` files still work.)

Most of a skill's power comes from clear natural-language instructions combined with the AI's built-in tools (file read, search, and so on). A skill folder can also carry a small helper script, such as a word counter, that Claude runs when the instructions tell it to. Your first skills won't need one.

The rule to remember: **use skill instructions for AI judgment; use code (a script in the skill, or an MCP tool) for anything that must come out the same every time.**

---

## Where Skills Live (5 min)

| Scope | Who can use it | Claude Code path | Cursor path | Commit to Git? |
|-------|----------------|-----------------|-------------|---------------|
| **Project** | Everyone who opens this project | `.claude/skills/<name>/SKILL.md` (or the older `.claude/commands/<name>.md`) | `.cursor/skills/<name>/SKILL.md` | ✅ Yes |
| **Personal** | Only you, in every project on your computer | `~/.claude/skills/<name>/SKILL.md` | `~/.cursor/skills/<name>/SKILL.md` | ❌ No, it's in your home folder |

> **🔵 Beginner Tip:** Start with a **project skill** so your team can use it. Keep a skill **personal** when it is just for you, such as a skill that reflects your own working habits.

> **Watch out:** a subfolder inside `.claude/commands/`, such as `.claude/commands/user/`, does **not** make a skill private. It only adds a prefix to the name (`/user:my-skill`), and the file is committed with the rest of the project.

When a personal skill and a project skill have the same name, Claude Code runs **your personal one**. (The order is: an organization's enterprise skills, then personal, then project.) Skills from plugins never clash, because their names carry the plugin prefix, such as `/doc-skills:check-style`.

Decide now, for the skill you're about to build: project or personal?

---

## The Skill Folder (5 min)

A skill is a **folder** with one required file inside it, `SKILL.md`. The folder name becomes the command name:

```
your-project/
└── .claude/
    └── skills/
        └── check-api-doc/      ← folder name = /check-api-doc
            └── SKILL.md        ← description at the top, then instructions
```

`SKILL.md` has two parts:

1. **Frontmatter** — a few lines between `---` markers at the very top. Always write a `description`: it tells Claude what the skill does and when to use it. `name` is optional, because it defaults to the folder name.
2. **Instructions** — everything below the frontmatter. This is where RTCCO goes.

Why a folder and not a single file? Later you can put helper files next to `SKILL.md`, such as worked examples or a style-guide excerpt, and the skill can point Claude at them. Anthropic's `skill-creator` produces exactly this layout.

> **You may also see `.claude/commands/<name>.md`.** That is the older single-file format, also called a custom slash command. It still works, and the example commands in `sample-project/.claude/commands/` use it. For new skills, use the folder.

---

## Anatomy of a Skill File (10 min)

RTCCO is what goes *inside* the file. Here is a complete `.claude/skills/check-api-doc/SKILL.md`:

```markdown
---
name: check-api-doc
description: Review API endpoint documentation for required sections and report gaps in a markdown table. Use when checking API doc completeness.
---

You are a senior technical editor specializing in API documentation.        ← ROLE

Review the API documentation file at: $ARGUMENTS                           ← TASK + INPUT

Context:
- Our audience is junior to mid-level developers
- We follow the Google Developer Style Guide
- This documentation is part of a developer portal                          ← CONTEXT

Check for these required sections:
1. Endpoint description
2. Authentication
3. Request parameters (name, type, required/optional, description)
4. Response format
5. Error codes
6. A working code example

Constraints:
- Do NOT suggest changes to code samples
- Report on presence/absence, not on accuracy
- Do not add a preamble or commentary                                       ← CONSTRAINTS

Output format:
| Section | Status | Finding | Fix |
|---------|--------|---------|-----|

After the table, provide a one-sentence summary: "This document is [ready/needs minor work/needs major revision] because..."
```

The `← ROLE` style labels are only for this lesson. Leave them out of your own file.

### Writing the `description`

The description does two jobs. It shows up next to the command when you type `/`, and Claude reads it to decide whether the skill fits a request you made in plain words, such as "is this API doc complete?". Write it as **what it does + when to use it**, in one or two sentences.

For more starting points, see [`resources/skill-templates.md`](../../resources/skill-templates.md) (six copy-paste templates; each one goes in a `SKILL.md` below a frontmatter block like the one above).

### The `$ARGUMENTS` Variable

`$ARGUMENTS` is the placeholder for whatever you type after the command. When you run `/check-api-doc sample-project/test-docs/bad-api-doc.md`, that path becomes `$ARGUMENTS`. This is what makes the skill work on any file, every time.

Without `$ARGUMENTS`, a skill is a one-trick pony. With it, the skill is reusable infrastructure.

---

## Build Your First Skill: Workshop (25 min)

Extended exercises live in [WORKSHOP.md](./WORKSHOP.md). The short version:

### Step 1: Create the Skill Folder (5 min)

Start Claude Code from the top folder of this course repo (the one that contains `sample-project/`). Then, in your terminal:

```bash
mkdir -p .claude/skills/check-api-doc
```

On Windows PowerShell, use `mkdir .claude\skills\check-api-doc`. Or skip the terminal: ask Claude, *"Create the folder .claude/skills/check-api-doc"*.

Cursor users: run `mkdir -p .cursor/skills/check-api-doc` instead. Everything else is the same.

### Step 2: Create Your `SKILL.md` (15 min)

Create `.claude/skills/check-api-doc/SKILL.md` using RTCCO. The file name must be exactly `SKILL.md`, in capitals. Start from this template — or paste **Template 1** from [`resources/skill-templates.md`](../../resources/skill-templates.md) below the frontmatter:

```markdown
---
description: [WHAT the skill does]. Use when [WHEN Claude should reach for it].
---

You are a [ROLE — be specific about expertise and domain].

Review the documentation at: $ARGUMENTS

Context:
- [WHO reads this documentation]
- [WHAT style guide we follow]
- [ANY other context the AI needs to do this well]

Checklist:
1. [Criterion 1] — [what PASS looks like]
2. [Criterion 2] — [what PASS looks like]
3. [Criterion 3] — [what PASS looks like]
4. [Add as many as your task requires]

Constraints:
- [What the AI must NOT do]
- [Any scope limitations]

Output:
[Describe exactly what the output should look like — table, list, report, etc.]
```

Adapt it to the task you described in your homework. The `---` lines must be the very first line of the file, with nothing above them.

### Step 3: Test Your Skill (5 min)

Type `/` in Claude Code and check that `check-api-doc` appears in the list with your description. Then run it:

```
/check-api-doc sample-project/test-docs/bad-api-doc.md
```

Evaluate the output:
- Did it catch the issues you expected?
- Did it generate false positives?
- Is the output format usable?

Now try it without the slash. Ask in plain words: *"Is sample-project/test-docs/bad-api-doc.md a complete API doc?"* If Claude uses your skill, the description is doing its job.

> **Not in the list?** Check three things: the folder is `.claude/skills/check-api-doc/` inside the folder where you started Claude, the file is named exactly `SKILL.md`, and the frontmatter starts on line 1. Then run `/reload-skills`, or restart Claude Code.

---

## Iterate: Common First-Round Fixes (10 min)

Pick one thing that didn't work in your test and fix it. These are the usual suspects:

| Problem | Fix |
|---------|-----|
| Role was too vague | Make it specific: "senior technical editor specializing in REST API documentation" |
| Output was unstructured | Add an explicit table or list format |
| AI added too much commentary | Add: "Output ONLY the table. No preamble." |
| Criteria were ambiguous | Describe what PASS looks like, not just the criterion name |
| False positives | Narrow the scope in Constraints |

Apply one fix, rerun the skill, and note what improved.

---

## Using Skills in VS Code and Cursor (5 min)

| Environment | How to invoke |
|-------------|--------------|
| **Claude Code** (terminal or VS Code extension) | Type `/` to list skills, then `/check-api-doc path/to/file.md` |
| **VS Code** | Open the Claude Code panel (Cmd+Shift+P → "Claude Code: Open"), then type `/` in chat |
| **Cursor** | Skills in `.cursor/skills/` are available to the agent; with Claude Code in the integrated terminal, use `/` as above |

Skills are picked up automatically when you add or remove files — no restart needed. Run `/` once to confirm your new skill appears in the list.

---

## Tips: Do and Don't (5 min)

| ✅ Do | ❌ Don't |
|-------|---------|
| Be specific with Role | Ask the AI to count or measure by eye — use a script or tool |
| Set output format explicitly | Let `SKILL.md` grow past ~500 lines — move detail into separate files |
| Use `$ARGUMENTS` for file input | Duplicate deterministic tool logic |
| One skill = one task | Leave constraints open-ended |

If a skill is getting long, that's a signal to break it into composable skills (for example, `/check-api-doc` plus `/style-check` chained in a workflow — Module 5 territory).

---

## Level Up: The `skill-creator` Tool (20 min — optional if time is short)

You just built a skill by hand — that's the foundation, and you should always understand what's happening underneath. Now meet the tool that automates the busywork: **`skill-creator`**, an official Claude skill from Anthropic.

`skill-creator` interviews you about the task, scaffolds a well-structured skill file, and can improve or test an existing skill (it even runs evals to measure how reliably your skill triggers and performs).

> **🔵 Beginner Tip:** Think of RTCCO as learning to cook, and `skill-creator` as a sous-chef. You still decide the recipe — the tool handles the prep work and plating.

### Step 1: Install it (one time)

`skill-creator` ships in Anthropic's official plugin marketplace (`claude-plugins-official`), which Claude Code registers automatically. Install it in one command:

```
/plugin install skill-creator@claude-plugins-official
```

Or install it interactively:

```
/plugin
→ open the Discover tab
→ search for "skill-creator"
→ select it and press Enter
→ choose User scope (available in all your projects) or Project scope (this repo only)
```

> If you don't see the `/plugin` command, update Claude Code to the latest version.

### Step 2: Use it

Run the skill and describe the documentation task you want to automate:

```
/skill-creator
```

Then answer its questions in plain language, for example:

> "I want a skill that reviews an API endpoint doc for the six required sections and reports what's missing in a markdown table."

`skill-creator` scaffolds the new skill for you, applying the same RTCCO structure you learned by hand.

### Step 3: Know what it produces

`skill-creator` writes the same kind of skill folder you just built by hand:

```
.claude/
  skills/
    check-api-doc/
      SKILL.md        ← name + description frontmatter, then instructions
```

Compare its `SKILL.md` with yours. Look at its `description` in particular: it is usually more specific about *when* to use the skill.

### Step 4: Refine with it

Point `skill-creator` at a skill you already built and ask it to tighten the description, add constraints, or run an eval. This is the fastest way to fix the first-round problems listed above.

---

## Discussion and Wrap-Up (10 min)

### Reflection Questions

1. What was the hardest element of the RTCCO framework to write? (Usually: Constraints)
2. What surprised you about the AI's interpretation of your prompt?
3. How is writing a skill different from writing a procedure for a human reader?
4. Would you commit your skill to Git for the team, or keep it personal? Why?

---

## Homework (Before Module 4)

1. **Refine** your `/check-api-doc` skill until it consistently produces output you'd use at work
2. **Build one more skill** from scratch — pick any task (templates in [`resources/skill-templates.md`](../../resources/skill-templates.md)):
   - `/style-check` — check a doc against your style guide rules
   - `/release-notes` — generate release notes from a changelog or git log
   - `/glossary-check` — flag terms that should be in a glossary
3. **Install `skill-creator`** (`/plugin install skill-creator@claude-plugins-official`) and use it to build or refine one skill. Compare its output to the one you hand-wrote.
4. **Browse** the example commands in `sample-project/.claude/commands/` (older single-file format). Start Claude Code inside `sample-project/` so they load, run `/style-check test-docs/bad-api-doc.md`, and compare the output to your own skill
5. Come to Module 4 with at least one skill ready — you'll bundle it into a plugin and publish it for the team to install

---

## 🔵 Beginner Checklist

Before moving to Module 4, confirm you can:

- [ ] Name the five RTCCO elements from memory
- [ ] Explain why `$ARGUMENTS` makes a skill reusable
- [ ] Choose the right skill scope (project or personal) for a given use case
- [ ] Build a `SKILL.md` from a blank file
- [ ] Test a skill and iterate based on output quality
- [ ] Identify which RTCCO element is weakest in a given prompt
- [ ] Install `skill-creator` and use it to scaffold a skill
- [ ] Create a skill folder with a `SKILL.md` and a `description` that says what it does and when to use it
- [ ] Recognise the older single-file format (`.claude/commands/<name>.md`) when you see it

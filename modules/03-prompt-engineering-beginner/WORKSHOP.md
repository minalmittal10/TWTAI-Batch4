# Workshop: Creating and Using Claude Code Skills in VS Code & Cursor

## What Are Skills?

Skills are **reusable prompt templates** that extend Claude Code's capabilities. (Claude Code used to call them "custom slash commands"; commands are now part of skills.) When you type `/skill-name` in Claude Code's chat, or when Claude decides a skill fits your request, the skill's markdown content is added to the conversation, giving Claude specialized instructions for a specific task.

Think of skills as **saved expert personas** — instead of typing a long prompt every time, you define it once and invoke it with a short command.

### How Skills Work Under the Hood

1. You create a markdown file (e.g., `SKILL.md` or a `.md` file in a commands directory)
2. The file contains frontmatter (name, description) and prompt content
3. When invoked via `/skill-name`, Claude Code reads the markdown and treats it as instructions
4. Claude then executes the task using its available tools (file read/write, search, bash, etc.)

Most of a skill's power comes from combining natural language instructions with Claude's tool access. A skill folder can also bundle helper scripts (for example `scripts/count-words.sh` next to `SKILL.md`) that Claude runs when the instructions say to, using `${CLAUDE_SKILL_DIR}` to find them.

---

## Skills vs. MCP Server Tools — What's the Difference?

| Aspect | Skills | MCP Server Tools |
|--------|--------|-----------------|
| **What they are** | Prompt templates (markdown files) | Executable functions exposed via MCP protocol |
| **Language** | Natural language (markdown) | Code (TypeScript, Python, etc.) |
| **Execution** | Claude interprets the prompt and uses its built-in tools | The MCP server runs the function and returns results to Claude |
| **Determinism** | Non-deterministic (AI-guided) | Deterministic (code runs the same way every time) |
| **Setup** | Drop a `.md` file in the right folder | Build and run an MCP server process |
| **Best for** | Workflows, reviews, documentation, analysis patterns | API calls, database queries, file transformations, calculations |
| **Example** | `/mcp-readme` — "Generate a README for this MCP project" | `analyze_schema` — parses an MCP config and returns structured JSON |

**Rule of thumb:** Use skills for tasks that benefit from AI reasoning and flexibility. Use MCP tools for tasks that need precise, repeatable logic.

---

## Where Skills Live

A skill lives in one of two places. The place decides who can use it.

### 1. Personal Skills (`~/.claude/skills/<skill-name>/SKILL.md`)

- Available in **every project** on your machine, for you only
- Live in your home folder (`~`), outside any project, so they never go into Git
- Great for personal workflows you use everywhere

```
~/.claude/skills/
├── mcp-readme/
│   └── SKILL.md
├── mcp-validate/
│   └── SKILL.md
└── code-review/
    └── SKILL.md
```

### 2. Project Skills (`.claude/skills/<skill-name>/SKILL.md`)

- Available only within a **specific project**
- Committed to git — shared with your team
- The older single-file form, `.claude/commands/<name>.md`, still works; you'll see it in older examples

```
your-project/
└── .claude/
    ├── skills/
    │   └── review-pr/
    │       └── SKILL.md
    └── commands/
        ├── run-tests.md
        └── deploy.md
```

> **A common mistake:** a subfolder such as `.claude/commands/user/` does **not** make a skill private. Subfolders only add a prefix to the name (`.claude/commands/user/my-debug-flow.md` runs as `/user:my-debug-flow`), and the file is committed like any other. For a skill only you use, put it in `~/.claude/skills/`.

### Priority Order

When two skills have the same name, Claude Code uses this order:
1. **Enterprise skills** (set up by an organization admin) — highest priority
2. **Personal skills** (`~/.claude/skills/`)
3. **Project skills** (`.claude/skills/` and `.claude/commands/`)

Skills that come from a plugin never clash, because their names carry the plugin prefix (`/plugin-name:skill-name`).

---

## Hands-On: Create Your First Skill

### Exercise 1 — A Simple Project Skill

Let's create a skill that generates a summary of any file.

**Step 1:** Create the skill folder in your project:

```bash
mkdir -p .claude/skills/summarize
```

**Step 2:** Create `.claude/skills/summarize/SKILL.md`:

```markdown
---
description: Summarize a source file's purpose, exports, dependencies and complexity. Use when someone asks what a file does.
---

Analyze the currently selected file or the file the user specifies: $ARGUMENTS

Provide:
1. **Purpose** — What does this file do? (1-2 sentences)
2. **Key exports** — List the main functions, classes, or constants exported
3. **Dependencies** — What does it import?
4. **Complexity** — Simple / Moderate / Complex, with a brief justification

Keep the summary under 200 words.
```

**Step 3:** Use it in Claude Code:

```
/summarize src/extension.ts
```

That's it! The folder name (`summarize`) becomes the command name, and the `description` lets Claude use the skill when you just ask "what does this file do?".

> **Older format:** the same instructions saved as `.claude/commands/summarize.md` (no folder, no frontmatter) also work. You'll see that format in older examples, including `sample-project/.claude/commands/`.

---

### Exercise 2 — A Skill with Frontmatter and Arguments

Create `.claude/skills/create-test/SKILL.md`:

```markdown
---
description: Generate unit tests for a file or function using the project's existing test framework.
---

You are a test engineer. Generate unit tests for the file or function the user specifies.

User arguments: $ARGUMENTS

## Rules
1. Use the project's existing test framework (look at package.json or existing test files)
2. Cover: happy path, edge cases, and error cases
3. Use descriptive test names that explain the expected behavior
4. Mock external dependencies, not internal logic
5. Output the test file — do not modify the source file
```

The `$ARGUMENTS` variable captures whatever the user types after the command:

```
/create-test src/utils/parser.ts
```

Here, `$ARGUMENTS` becomes `src/utils/parser.ts`.

---

### Exercise 3 — A Personal Skill (Available in Every Project)

Create a reusable code review skill:

**Step 1:** Create the skill directory:

```bash
mkdir -p ~/.claude/skills/code-review
```

**Step 2:** Create `~/.claude/skills/code-review/SKILL.md`:

```markdown
---
name: code-review
description: Perform a thorough code review on staged or specified files
---

Review the code changes (staged git diff, or the files/selection the user specifies).

## Review Checklist
- [ ] **Correctness** — Does the logic do what it claims?
- [ ] **Edge cases** — Are boundary conditions handled?
- [ ] **Security** — Any injection, auth, or data exposure risks?
- [ ] **Performance** — Unnecessary loops, allocations, or blocking calls?
- [ ] **Readability** — Clear naming, reasonable function length?
- [ ] **Tests** — Are changes covered by tests?

## Output Format
For each issue found:
- **File:Line** — location
- **Severity** — Critical / Warning / Suggestion
- **Issue** — What's wrong
- **Fix** — How to fix it

If the code looks good, say so briefly. Don't invent problems.
```

**Step 3:** Use it from any project:

```
/code-review
```

> **Note:** A skill folder needs a file named `SKILL.md`. Its frontmatter is optional: `name` defaults to the folder name, but always write a `description` so Claude knows when to use the skill. Single-file commands in `.claude/commands/` use the filename as the name and don't need frontmatter.

---

### Exercise 4 — A Skill That Chains Other Skills

Skills can reference other skills or multi-step workflows. Create `.claude/skills/full-review/SKILL.md` (add a `description` line in frontmatter, as in Exercise 1):

```markdown
Perform a complete review of this project's MCP server:

1. First, read the project structure and identify the MCP server entry point
2. Check that `mcp-assistant-manifest.json` exists. If not, tell the user to run `/mcp-manifest` first
3. Validate the server against quality standards (perform the checks from `/mcp-validate`)
4. Generate an updated README if the current one is outdated
5. Summarize findings in a table:
   | Category | Status | Issues |
   |----------|--------|--------|

Stop after each major step and report progress.
```

---

## Using Skills in VS Code and Cursor

### VS Code (with Claude Code extension)

1. Open the **Claude Code** panel (Cmd+Shift+P → "Claude Code: Open")
2. Type `/` to see available skills
3. Select a skill or type its name (e.g., `/summarize`)
4. Add arguments after the command if needed

### Cursor

1. Open **Cursor Chat** (Cmd+L) or **Composer** (Cmd+I)
2. If using Claude Code within Cursor's terminal, type `/` to list skills
3. Skills in `.claude/skills/` (and older commands in `.claude/commands/`) are automatically detected

### Both IDEs

- Skills are picked up automatically — no restart needed after creating a new `.md` file
- The skill list updates when you add or remove skill folders (run `/reload-skills` if one doesn't appear)
- You can invoke skills mid-conversation to switch Claude's behavior

---

## Tips and Best Practices

### Do

- **Be specific** — "You are a security auditor" works better than "Review this code"
- **Set constraints** — "Output only the markdown, no commentary" prevents rambling
- **Use $ARGUMENTS** — Makes skills flexible and reusable
- **Structure output** — Tell Claude exactly what format you want (tables, checklists, etc.)
- **Keep skills focused** — One skill = one task. Compose them for workflows.

### Don't

- **Don't ask Claude to measure by eye** — For anything that must be exact (word counts, link checks), bundle a small script in the skill folder or use an MCP tool.
- **Don't make skills too long** — Keep `SKILL.md` under about 500 lines; move reference material and long examples into separate files in the skill folder
- **Don't duplicate tool functionality** — If an MCP tool already does it deterministically, don't recreate it as a skill

---

## Quick Reference

| I want to... | Create a skill at... |
|---|---|
| Use it myself in every project | `~/.claude/skills/<name>/SKILL.md` (personal) |
| Share it with my team | `.claude/skills/<name>/SKILL.md` or `.claude/commands/<name>.md` (commit to git) |

| Skill feature | Syntax |
|---|---|
| Capture user input | `$ARGUMENTS` |
| Set the command name | Filename (`.claude/commands/`) or folder name / `name:` frontmatter (`SKILL.md`) |
| Set the description | `description:` frontmatter (otherwise Claude uses the first non-empty line) |

---

## Exercises to Try on Your Own

1. **`/explain-error`** — A skill that takes an error message and searches the codebase for the likely cause
2. **`/migration-guide`** — A skill that reads a `CHANGELOG.md` and generates upgrade steps
3. **`/doc-function`** — A skill that adds JSDoc/docstring to a selected function
4. **`/security-scan`** — A skill that checks for OWASP Top 10 vulnerabilities in a file

# Module 6: Building MCP Tools — Extending a Real Server
## 🟠 Advanced Level

**Duration:** 2 hours | **Prerequisite:** Modules 1–5

---

## What This Level Means

**Advanced** means you've mastered skills and are ready to cross into the builder's side. You'll read and modify real TypeScript code — not write it from scratch. Think of this as editing a template document: you don't design the architecture, you fill in the parts that are specific to your needs.

By the end of this module, you are no longer just a user of AI tools. You are a co-architect.

### Advanced Learning Objectives

By the end of Module 6, you will be able to:
- Read and explain TypeScript MCP server code in plain language
- Add a new tool to an existing MCP server
- Expose a resource (e.g., your style guide) through an MCP server
- Connect your MCP server to Claude Code and verify it works

---

## What We're Building (10 min)

A working MCP server called **doc-quality-checker** with three tools, one resource, and a skill that synthesizes all results.

```
+------------------------------------------+
|         doc-quality-checker              |
|                                          |
|  Tools (deterministic):                  |
|    check_doc_completeness  → structured  |
|    extract_api_endpoints   → structured  |
|    grade_readability       → score       |
|                                          |
|  Resources (readable data):              |
|    style-guide → your team's rules       |
|                                          |
|  Skill (AI-powered synthesis):           |
|    /doc-review → compiled report         |
+------------------------------------------+
```

### Why Do This?

You don't need to become a developer. But understanding MCP servers means you can:
- **Propose tools** with precision: "We need a tool that reads OpenAPI specs and returns undocumented endpoints"
- **Read and review** what a tool does before trusting it in your workflow
- **Collaborate effectively** with engineers who build tools for your team
- **Own** your documentation tooling instead of waiting for IT

---

## Step 1: Explore the Starter Project (15 min)

Open the `sample-project/` folder at the top of the course repo (the same folder whose test docs you used on Days 1 and 3). Let's understand the structure:

```
sample-project/
  package.json          ← Dependencies and npm scripts
  tsconfig.json         ← TypeScript configuration
  src/
    index.ts            ← The MCP server (starter code)
  test-docs/
    good-api-doc.md     ← A well-written example
    bad-api-doc.md      ← A doc with deliberate issues
    style-guide.md      ← The style guide resource
  .claude/commands/     ← Example skills from Module 3 (not used today)
```

### Reading `package.json` Like a Technical Writer

```json
{
  "name": "doc-quality-checker",
  "version": "1.0.0",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.32.0",
    "zod": "^4.2.0"
  }
}
```

In plain language:
- `build` → Compiles TypeScript (`.ts`) into JavaScript (`.js`)
- `start` → Runs the compiled server
- `@modelcontextprotocol/sdk` → The official MCP library (version 1.x) — it handles the protocol for us
- `zod` → A small library for describing the *inputs* a tool accepts. The MCP library turns that description into the input schema Claude sees.

### Install the Dependencies (Do This Now)

You need **Node.js 22 or later** (the current LTS). Check with `node --version`. Then, from the top folder of the course repo:

```bash
cd sample-project
npm install
```

`npm install` downloads the libraries listed above into `node_modules/`. Skip it and `npm run build` fails with `tsc: command not found` or `Cannot find module '@modelcontextprotocol/sdk'`.

> **Version note:** This lesson uses the stable 1.x SDK (`@modelcontextprotocol/sdk`). A 2.x SDK also exists, split into new packages such as `@modelcontextprotocol/server`. Its import paths are different, so don't mix code from 2.x tutorials into this project.

### Don't Panic About TypeScript

You won't write TypeScript from scratch. You will:
1. **Read** code with explanations
2. **Copy** new code from this lesson
3. **Understand** what each part does
4. **Modify** small parts to customize

It's exactly like editing a template document. You change the content, not the layout.

---

## Step 2: Read the Starter Code (25 min)

Open `src/index.ts`. Here is a guided walkthrough of each section:

### Section 1: Imports and Setup

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
```

**In plain language:** We're loading the MCP library (so we don't have to write the protocol ourselves), `zod` (for describing tool inputs), and Node.js built-ins for reading files and working with file paths.

### Section 2: Creating the Server

```typescript
const server = new McpServer({
  name: "doc-quality-checker",
  version: "1.0.0",
});
```

**In plain language:** Create an MCP server with a name and version. This is what Claude will see when it connects.

### Section 2b: Finding Files

```typescript
function resolveDocPath(filePath: string): string {
  return path.resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), filePath);
}
```

**In plain language:** When Claude Code starts your server, it passes the location of your project folder in `CLAUDE_PROJECT_DIR`. This helper turns a relative path such as `sample-project/test-docs/bad-api-doc.md` into a full path from that folder. Absolute paths are used as they are.

### Section 3: Registering a Tool

```typescript
server.registerTool(
  "check_doc_completeness",
  {
    title: "Check doc completeness",
    description: "Check if a documentation file has all required sections",
    inputSchema: z.object({
      filePath: z.string().describe("Path to the documentation file to check"),
    }),
  },
  async ({ filePath }) => {
    const content = fs.readFileSync(resolveDocPath(filePath), "utf-8");
    const requiredSections = [
      "Description", "Authentication", "Parameters", 
      "Response", "Error", "Example"
    ];
    const missing = requiredSections.filter(
      section => !content.toLowerCase().includes(section.toLowerCase())
    );
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          file: filePath,
          missing_sections: missing,
          score: `${requiredSections.length - missing.length}/${requiredSections.length}`,
          status: missing.length === 0 ? "COMPLETE" : "INCOMPLETE"
        }, null, 2)
      }]
    };
  }
);
```

**In plain language:** Register a tool called `check_doc_completeness`. It has three parts:

1. **The name** — what Claude calls the tool.
2. **The config** — a `title`, a `description` that helps Claude decide *when* to use the tool, and an `inputSchema` that says what the tool accepts. Read `z.string().describe("...")` as "a text value, and here is what it means."
3. **The handler** — the code that runs. It reads the file, checks for required sections, and returns a structured result.

> **Why not `server.tool(...)`?** Older tutorials use `server.tool(name, description, schema, handler)`. That method is deprecated in SDK 1.x and removed in 2.x. Also, the input schema must be written with `zod`. A plain object such as `{ filePath: { type: "string" } }` does **not** compile; TypeScript reports `No overload matches this call`.

> **🟠 Advanced Insight:** The tool is *deterministic* — it always produces the same output for the same input. This is fundamentally different from a skill, which is AI-generated and can vary.

---

## Step 3: Add a New Tool — Live Exercise (30 min)

### Your Task

Add a `grade_readability` tool that:
1. Reads a documentation file
2. Counts average sentence length
3. Returns a readability score and grade (Easy / Moderate / Complex)

### The Code to Add

Copy this block into `src/index.ts`, replacing the `// TODO (Module 6, Step 3)` comment below the existing `check_doc_completeness` tool:

```typescript
server.registerTool(
  "grade_readability",
  {
    title: "Grade readability",
    description: "Grade the readability of a documentation file based on sentence length",
    inputSchema: z.object({
      filePath: z.string().describe("Path to the documentation file to grade"),
    }),
  },
  async ({ filePath }) => {
    const content = fs.readFileSync(resolveDocPath(filePath), "utf-8");
    
    // Remove markdown syntax for cleaner sentence analysis
    const plainText = content
      .replace(/```[\s\S]*?```/g, "")  // remove code blocks
      .replace(/`[^`]+`/g, "code")     // replace inline code
      .replace(/#+\s/g, "")            // remove heading markers
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"); // simplify links
    
    const sentences = plainText.split(/[.!?]+/).filter(s => s.trim().length > 10);
    const words = plainText.split(/\s+/).filter(w => w.length > 0);
    const avgSentenceLength = sentences.length > 0 ? words.length / sentences.length : 0;
    
    let grade: string;
    let recommendation: string;
    if (avgSentenceLength < 15) {
      grade = "Easy";
      recommendation = "Good readability for developer audiences.";
    } else if (avgSentenceLength < 25) {
      grade = "Moderate";
      recommendation = "Acceptable. Consider shortening the longest sentences.";
    } else {
      grade = "Complex";
      recommendation = "Too complex. Target sentences under 25 words for developer docs.";
    }
    
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          file: filePath,
          avg_sentence_length: Math.round(avgSentenceLength),
          grade,
          recommendation,
          sentence_count: sentences.length,
          word_count: words.length
        }, null, 2)
      }]
    };
  }
);
```

### Build and Test

```bash
cd sample-project   # skip this line if you are already in sample-project
npm install         # only needed once
npm run build
```

If it compiles without errors, a `dist/index.js` file appears and you're ready to connect it to Claude. Run `npm run build` again every time you change `src/index.ts`.

---

## Step 4: Connect to Claude Code (15 min)

Add the server to Claude Code's configuration. Run this in your **terminal** (not inside a Claude Code chat), from the top folder of the course repo, which is where you start Claude for this course:

```bash
claude mcp add doc-quality-checker -- node /absolute/path/to/sample-project/dist/index.js
```

- Everything after `--` is the command that starts your server. Use the **full path** to `dist/index.js`. On macOS or Linux, run `pwd` inside `sample-project` to get it. On Windows, use a path such as `C:/Users/you/.../sample-project/dist/index.js`.
- By default the server is added with **local scope**: it only loads when you start Claude in that same folder. Add `--scope user` before the name to make it available in every folder.

Check that it connects:

```bash
claude mcp list
```

You should see `doc-quality-checker: ... - ✔ Connected`. Then start Claude Code (`claude`) in the same folder and run:

```
/mcp
```

You should see `doc-quality-checker` listed with its tools. Now test your tools:

```
Use check_doc_completeness on sample-project/test-docs/bad-api-doc.md
Use grade_readability on sample-project/test-docs/good-api-doc.md
```

The path is relative to the folder you started Claude in. If in doubt, give the full path.

> **Changed the code?** Run `npm run build`, then reconnect the server from `/mcp` (or restart Claude Code). The running server does not pick up changes on its own.

### Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `No overload matches this call` during `npm run build` | You pasted an older `server.tool(...)` example with a plain `{ type: "string" }` schema. Use the `registerTool` + `z.object(...)` pattern from this lesson. |
| `tsc: command not found` or `Cannot find module '@modelcontextprotocol/sdk'` | Run `npm install` in `sample-project` first. |
| `✘ Failed to connect` in `claude mcp list` | The path after `node` is wrong or relative, or you haven't run `npm run build`. Run `claude mcp get doc-quality-checker` to see the error. |
| Server not listed in `/mcp` | You started Claude in a different folder from the one where you ran `claude mcp add`. Start it in the same folder, or re-add with `--scope user`. |
| Tool returns `ENOENT: no such file or directory` | The file path is wrong. Give the full path to the doc. |
| New tool doesn't appear | Rebuild, then reconnect the server from `/mcp`. |

---

## Shortcut: Scaffold with Claude's Built-in MCP Builder (Optional, 10 min)

Instead of writing code from scratch, Claude Code includes a scaffolding plugin that generates a working MCP server from a plain-language description of your tools.

### Install the Plugin

In a Claude Code session, run:

```
/plugin install mcp-server-dev@claude-plugins-official
```

If you see a marketplace error, first register the official plugin source:

```
/plugin marketplace add anthropics/claude-plugins-official
```

Then reload plugins for the current session:

```
/reload-plugins
```

### Generate Your Server

```
/mcp-server-dev:build-mcp-server
```

Claude will ask what your server should do. Describe your tools in plain language — for example, "a tool that reads a Markdown file and flags passive voice" — and it will recommend a deployment model and scaffold the server. The options are:
- **Remote HTTP server** — hosted in the cloud, accessible from any client (its default recommendation for anything that wraps a cloud API)
- **MCPB bundle** — a local server packaged with its runtime, so users can install it without setting up Node.js
- **Local stdio server** — runs as a process on your machine, connected via `claude mcp add` (what this module builds)

### When to Use MCPBuilder vs. Writing Code

| Use MCPBuilder | Write code manually |
|---|---|
| Prototyping a new idea quickly | When you need precise logic |
| You're unfamiliar with TypeScript | When adapting an existing server |
| You want to see the pattern first | When a code review is required |

MCPBuilder gives you a working skeleton. You still need to understand the code to customize or maintain it — which is exactly what this module teaches.

---

## Going Further: A Better MCP for General Technical Writers

The `doc-quality-checker` server built in this module is useful, but its `check_doc_completeness` tool is wired to API documentation sections (Authentication, Parameters, Response). Most technical writing work — how-to guides, concept articles, tutorials, release notes — has nothing to do with APIs.

### Recommended Alternative: `style-guide-enforcer`

A **Style Guide & Terminology Enforcer** MCP serves every kind of technical writer, regardless of domain.

```
+------------------------------------------+
|         style-guide-enforcer             |
|                                          |
|  Tools:                                  |
|    check_terminology  → flag banned      |
|                          words and       |
|                          suggest approved|
|                          alternatives    |
|    detect_passive_voice → sentences to  |
|                           revise        |
|    validate_doc_structure → check        |
|                             required     |
|                             sections     |
|                             by doc type  |
|                                          |
|  Resources:                              |
|    glossary → approved term list         |
|    structure-rules → section rules       |
|                       per doc type       |
+------------------------------------------+
```

**Why this is better for your portfolio:**

- Every technical writing team has a style guide — this is immediately relatable to any hiring manager
- The glossary is a plain JSON or CSV file you maintain, no coding required
- It works on any doc type: how-to, tutorial, reference, release note
- Demonstrates that you understand *documentation governance*, not just formatting

**What the `check_terminology` tool would look like:**

```typescript
server.registerTool(
  "check_terminology",
  {
    title: "Check terminology",
    description: "Flag banned terms and suggest approved alternatives from the team glossary",
    inputSchema: z.object({
      filePath: z.string().describe("Path to the doc file to check"),
      glossaryPath: z.string().describe("Path to approved-terms JSON file"),
    }),
  },
  async ({ filePath, glossaryPath }) => {
    const content = fs.readFileSync(resolveDocPath(filePath), "utf-8");
    const glossary = JSON.parse(fs.readFileSync(resolveDocPath(glossaryPath), "utf-8"));
    // glossary format: [{ banned: "whitelist", approved: "allowlist" }, ...]
    const violations = glossary.filter(({ banned }: { banned: string }) =>
      new RegExp(`\\b${banned}\\b`, "gi").test(content)
    ).map(({ banned, approved }: { banned: string; approved: string }) => ({
      found: banned,
      use_instead: approved
    }));
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          file: filePath,
          violations_found: violations.length,
          violations,
          status: violations.length === 0 ? "PASS" : "NEEDS_REVISION"
        }, null, 2)
      }]
    };
  }
);
```

> **Try it:** A finished version is in [`style-guide-enforcer/`](./style-guide-enforcer/). Run `npm install` and `npm run build` there, connect it with `claude mcp add`, then replace `data/glossary.json` and `data/structure-rules.json` with your own team's rules.

---

## Step 5: Publish Your MCP Server to the Official Registry

Once your server works locally, you can publish it so anyone can discover and install it — a strong portfolio item that shows you can ship, not just build.

**Official registry:** https://registry.modelcontextprotocol.io

> The official registry is in **preview**: details can change before general availability. These steps follow the [official quickstart](https://modelcontextprotocol.io/registry/quickstart). The registry stores only *metadata* about your server; the code itself is published to npm.

### Prerequisites

Before submitting, you need:

- [ ] A public GitHub repository for the server
- [ ] An [npm](https://www.npmjs.com) account and a GitHub account
- [ ] A `README.md` that documents what the server does, how to install it, and what each tool does
- [ ] A working `npm run build` that compiles without errors

### Step 1: Prepare `package.json`

```json
{
  "name": "@your-npm-username/style-guide-enforcer",
  "version": "1.0.0",
  "description": "MCP server that checks docs against a custom style guide and terminology glossary",
  "mcpName": "io.github.your-github-username/style-guide-enforcer",
  "repository": {
    "type": "git",
    "url": "https://github.com/your-github-username/style-guide-enforcer.git"
  },
  "bin": {
    "style-guide-enforcer": "./dist/index.js"
  },
  "files": ["dist", "data"],
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "prepublishOnly": "npm run build"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.32.0",
    "zod": "^4.2.0"
  }
}
```

What each new field does:

- `name` — a **scoped** name (`@your-npm-username/...`) avoids clashing with packages that already exist on npm.
- `mcpName` — your server's name in the registry. The registry checks that it matches `server.json`. With GitHub sign-in it **must** start with `io.github.your-github-username/`.
- `bin` — lets people run your server with `npx @your-npm-username/style-guide-enforcer`.
- `files` — what goes into the npm package. Without it, npm skips `dist/` because this repository's `.gitignore` excludes it, and the published package has no server code.
- `prepublishOnly` — builds the server automatically before every publish.

Also make sure `src/index.ts` starts with a shebang line, before the imports, so `npx` knows to run the file with Node:

```typescript
#!/usr/bin/env node
```

### Step 2: Publish to npm

```bash
npm adduser                  # sign in to npm, once
npm publish --access public
```

Your package will be live at `https://www.npmjs.com/package/@your-npm-username/style-guide-enforcer`.

### Step 3: Install `mcp-publisher`

On macOS or Linux, with Homebrew:

```bash
brew install mcp-publisher
```

Or download the pre-built binary (macOS/Linux):

```bash
curl -L "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_$(uname -s | tr '[:upper:]' '[:lower:]')_$(uname -m | sed 's/x86_64/amd64/;s/aarch64/arm64/').tar.gz" | tar xz mcp-publisher && sudo mv mcp-publisher /usr/local/bin/
```

Windows users can download `mcp-publisher_windows_amd64.tar.gz` from the [registry releases page](https://github.com/modelcontextprotocol/registry/releases). Check the install with `mcp-publisher --help`.

### Step 4: Create `server.json`

In your project folder, run:

```bash
mcp-publisher init
```

This creates a `server.json` file. Check that:

- `name` matches `mcpName` in `package.json`
- `packages[0].identifier` is your npm package name and `version` matches the version you published
- `transport.type` is `stdio`
- You delete the sample `environmentVariables` block if your server doesn't need any

### Step 5: Sign in and publish

```bash
mcp-publisher login github
mcp-publisher publish
```

`login github` prints a code. Open `https://github.com/login/device`, enter the code, and authorize. Then `publish` uploads `server.json`. Confirm your listing:

```bash
curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.your-github-username/style-guide-enforcer"
```

| Error | Fix |
|---|---|
| `Registry validation failed for package` | `mcpName` is missing from the **published** `package.json`. Add it, bump the version, and publish to npm again. |
| `You do not have permission to publish this server` | The name must start with `io.github.<your GitHub username>/`. |
| `Invalid or expired Registry JWT token` | Run `mcp-publisher login github` again. |

### Alternative Registries (Easier to Start)

If the official CLI feels complex, these community directories also list MCP servers. Each has its own submission process, so check the site for current steps:

| Registry | URL | Best for |
|---|---|---|
| **Smithery** | smithery.ai | AI-specific discovery |
| **PulseMCP** | pulsemcp.io | Community browsing |
| **Glama** | glama.ai | Discovery and reviews |
| **MCP.so** | mcp.so | Simple directory listing |

> **Portfolio tip:** Publishing to even one registry gives you a real URL you can link to in your portfolio or resume. The entry in your `README.md` is itself a documentation artifact — write it as you would any product doc.

> **Shortcut:** Ask Claude Code to "prepare this server for the MCP registry". It can add `mcpName`, `files`, and the shebang, and fill in `server.json` for you. You still run `npm publish` and `mcp-publisher` yourself, because they use your accounts.

---

## Discussion and Wrap-Up (10 min)

### Reflection Questions

1. What is the key difference between the *tool* checking completeness and a *skill* checking completeness?
2. What tools would be most valuable for your team's documentation workflow?
3. What would you need to ask an engineer to build for you — and how would you describe it?

---

## Homework (Before Module 7)

1. **Add** the `extract_api_endpoints` tool to your MCP server (follow the same pattern)
2. **Add** your style guide as a Resource, using the pattern below
3. **Verify** all three tools and the resource work from Claude Code

**Resource pattern.** Replace the `// TODO (Homework): Expose test-docs/style-guide.md as a resource` comment with:

```typescript
server.registerResource(
  "style-guide",
  "docs://style-guide",
  {
    title: "Team style guide",
    description: "The documentation style guide every doc should follow",
    mimeType: "text/markdown",
  },
  async (uri) => ({
    contents: [{
      uri: uri.href,
      text: fs.readFileSync(path.join(__dirname, "../test-docs/style-guide.md"), "utf-8"),
    }],
  })
);
```

**In plain language:** A resource is read-only data that Claude can pull into the conversation. `docs://style-guide` is its address. After you rebuild and reconnect, type `@` in Claude Code to see it in the list, or ask Claude to "read the style-guide resource from doc-quality-checker". The finished `style-guide-enforcer/` shows two more resource examples.

---

## 🟠 Advanced Checklist

Before moving to Module 7, confirm you can:

- [ ] Read a TypeScript MCP server file and explain each section in plain language
- [ ] Add a new tool to an existing MCP server by copying and adapting existing code
- [ ] Build and compile an MCP server without errors
- [ ] Connect an MCP server to Claude Code and verify the connection
- [ ] Run a tool from Claude Code and interpret the output
- [ ] Explain the difference between deterministic tool output and AI skill output
- [ ] Use the MCPBuilder plugin (`/mcp-server-dev:build-mcp-server`) to scaffold a new server
- [ ] Describe at least one MCP server idea that would help your own team's documentation workflow
- [ ] Prepare a project for registry submission: `package.json` with `mcpName`, `bin`, and `files`, a shebang in `index.ts`, a `server.json`, and a complete `README.md`

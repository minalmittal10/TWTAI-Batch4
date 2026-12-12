# Setup Guide — AI-Powered Documentation Mastery
## Tech Writer's Tribe | Prerequisites and Installation

**Read this guide once before installing anything.** Plan for about 60 minutes the first time through.

---

## Choose your track first

This program runs two ways. Pick one before you install anything.

| | Writers' track (Claude.ai web) | Engineering track (Claude Code) |
|---|---|---|
| **Covers** | Days 1–5 fully; day 7's portfolio publishes from the browser | All 8 days, including plugins and local MCP servers |
| **You need** | A Claude account and a browser | Everything in this guide (steps 1–9) |
| **Setup time** | ~5 minutes | ~60 minutes |
| **Accounts** | Claude account (plus GitHub for day 7) | Claude, GitHub, and Atlassian accounts |

**Writers' track setup, in full:**

1. Go to [claude.ai](https://claude.ai) and sign in (Pro, Max, Team, or Enterprise is needed for custom Skills).
2. Open **Customize → Skills** and confirm you can add a Skill. If it is greyed out, ask your Team or Enterprise admin to enable custom Skills, code execution, and file creation.
3. Create a **Project** (you will use it from day 1).
4. For day 7, have a free [GitHub](https://github.com) account ready.

That is all the writers' track needs for days 1–5. The rest of this guide is the engineering track. See the [Claude.ai web-interface guide](docs/claude-web-guide.html) for how each command-line step maps to the browser.

> **The two tracks can share a room.** Writers' track participants pair with an engineering-track partner for the plugin and server exercises in days 4, 6, and 8.

---

## Before You Start: Required Prerequisites

Before beginning the workshop, install and confirm the following tools and accounts:

| # | Requirement | Why it's required |
|---|-------------|------------------|
| 1 | Cursor IDE | Your editor for writing, reading project files, and working with MCP-related projects |
| 2 | Node.js 22 or later (LTS) | Required to build and run the sample project and MCP server exercises |
| 3 | Git | Required to clone the training repository and manage your work |
| 4 | GitHub account | Needed to access the course repo and publish work when required |
| 5 | Atlassian account | Required for the Atlassian MCP exercise in Module 5 (Jira/Confluence access) |
| 6 | Claude Code CLI | The CLI used throughout the workshop for skills, plugins, and agent workflows. Needs a paid Claude plan (Pro, Max, Team or Enterprise); the free plan doesn't include Claude Code |
| 7 | `uv` | Runs the Git MCP server in Module 5 |
| 8 | Course training repo | The workshop materials, sample project, and starter exercise files |

> You need both Cursor and Claude Code CLI. They are separate tools. Cursor is for editing files; Claude Code is the command-line AI shell used in the course.

---

## System Requirements

| Requirement | Minimum | Recommended |
|---|---|---|
| OS | macOS 13+, Windows 10 (1809)+, Ubuntu 20.04+ | macOS 14+ or Ubuntu 22.04+ |
| RAM | 8 GB (Claude Code itself needs 4 GB) | 16 GB |
| Storage | 5 GB free | 10 GB free |
| Internet | Stable broadband | Required throughout the course |

> **Windows users:** Use [Windows Terminal](https://aka.ms/terminal) or [Git Bash](https://git-scm.com/downloads) instead of Command Prompt. The primary sidebar and toolbar in Cursor/VS Code sit in different places than on macOS — if you cannot find a panel by its icon, open it by name from the Command Palette (`Ctrl+Shift+P`).

> **Mac users — check your chip first.** Apple menu → **About This Mac**. If it says **Apple M1/M2/M3**, you have Apple Silicon; if it says **Intel**, you have an Intel Mac. Several install commands differ between the two (see Step 3 and Troubleshooting). Intel Macs work fine for this course; very old Intel Macs may be limited to older tool versions, which is also fine.

---

## Step 1 — Install Cursor IDE

1. Go to [cursor.com](https://cursor.com)
2. Download the installer for your OS and run it (accept defaults)
3. Launch Cursor and sign in with GitHub or Google (free tier is fine)

**Recommended extensions** (open the Extensions panel: `Cmd+Shift+X` / `Ctrl+Shift+X`):
- **Markdown All in One** — better markdown editing
- **YAML** — for configuration files
- **GitLens** — Git history inside the editor

**Verify:** Cursor opens and you can create a new file (`Cmd+N` / `Ctrl+N`). Done.

> **Why Cursor for this course?** Cursor supports the Model Context Protocol natively via `.cursor/mcp.json`, which is used in the later workshop modules.

---

## Step 2 — Install Node.js (LTS)

Install the current **LTS** version (22 or later). Node.js 20 reached end of life in April 2026, so don't use it for new installs.

### macOS
- Installer: download the **LTS** `.pkg` from [nodejs.org](https://nodejs.org) and run it
- Or with Homebrew: `brew install node@22`

### Windows
1. Download the **LTS Windows Installer (.msi)** from [nodejs.org](https://nodejs.org)
2. Run it — check **"Automatically install necessary tools"** when prompted
3. Close and reopen your terminal afterward

### Linux (Ubuntu/Debian)
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Verify** (in a terminal — Cursor's built-in terminal works fine, open with `` Ctrl+` ``):
```bash
node --version    # v22.x.x or higher
npm --version     # 10.x.x or higher
```

If `node` is not found, close and reopen the terminal.

---

## Step 3 — Install Git

### macOS (Apple Silicon and Intel)
Git usually ships with the Xcode Command Line Tools. First try:
```bash
git --version
```
If it prints a version, Git is installed — skip ahead. If not, you'll be prompted to install the developer command line tools — click **Install**. That alone is enough for this course; you do not need Homebrew.

**Prefer Homebrew?** `brew` lives in a different place depending on your chip, and this trips up a lot of copied commands:
- **Apple Silicon (M1/M2/M3):** Homebrew installs to `/opt/homebrew`. `brew install git` works as documented.
- **Intel Mac:** Homebrew installs to `/usr/local`. The one-line installer on brew.sh still works, but snippets that hard-code `/opt/homebrew` will fail. If `brew` is "command not found" after installing, add it to your PATH: `echo 'eval "$(/usr/local/bin/brew shellenv)"' >> ~/.zshrc && source ~/.zshrc`.

**Homebrew won't install on an older Intel Mac?** Use the Xcode Command Line Tools above (simplest), or MacPorts — see Troubleshooting, "Git won't install on an Intel Mac."

### Windows
1. Download from [git-scm.com/download/win](https://git-scm.com/download/win)
2. During install, choose **"Git from the command line and also from 3rd-party software"**
3. Choose **"Checkout Windows-style, commit Unix-style"**

### Linux
```bash
sudo apt-get install git
```

### Configure Git (all platforms — required)
```bash
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

**Verify:** `git --version` shows `git version 2.x.x`.

---

## Step 4 — Create a GitHub Account

If you don't already have one: sign up at [github.com](https://github.com) and verify your email. That's it.

---

## Step 5 — Create an Atlassian Account

This is needed for the Atlassian MCP server exercise in Module 5, where Claude connects to Jira and Confluence.

1. Go to [id.atlassian.com](https://id.atlassian.com/) and sign up or sign in
2. If you already have an Atlassian account, use it. If not, create a personal Atlassian account that you can access during the workshop
3. If needed, create or join a Jira project and Confluence space for the workshop exercises
4. Keep your login ready — Claude Code will prompt you to authorize access when the Atlassian MCP server is configured

> Use an account you control personally. Do not rely on a work-only account if your employer restricts third-party access or app authorization.

> If you are not using the Atlassian exercise in Module 5, you can skip this for now. It is still recommended for the full workshop experience.

---

## Step 6 — Install Claude Code CLI

Use Anthropic's native installer. It doesn't need Node.js, and it keeps Claude Code updated automatically. Open a terminal (Cursor's terminal is fine: `` Ctrl+` ``) and run the line for your system:

**macOS, Linux or WSL:**
```bash
curl -fsSL https://claude.ai/install.sh | bash
```

**Windows PowerShell** (your prompt starts with `PS C:\`):
```powershell
irm https://claude.ai/install.ps1 | iex
```

**Windows Command Prompt** (prompt starts with `C:\` and no `PS`):
```bat
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
```

You don't need to run any of these as Administrator, and you don't need `sudo`. On Windows, also install Git (Step 3) so Claude Code can use Git Bash.

**Verify:** open a **new** terminal window, then run:
```bash
claude --version
claude doctor
```

`claude --version` prints a version number. `claude doctor` checks the install and lists any problems with a suggested fix. If `claude` is not found, see Troubleshooting below.

> **Prefer not to use the terminal?** The [Claude desktop app](https://claude.ai/download) includes Claude Code with a graphical interface. You can use it for most of the course; the hands-on steps still show terminal commands.

### Sign in
```bash
claude
```

On first launch, Claude Code opens your browser to sign in. Use your Claude account on a **Pro, Max, Team or Enterprise** plan. You do **not** need an API key. (An Anthropic Console account with API credits also works, if your organization uses one.)

## Step 6b — Install `uv` (for Module 5)

The Git MCP server in Module 5 is a Python program that runs through `uvx`, which comes with `uv`. You don't need to install Python yourself.

**macOS or Linux:**
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

**Windows PowerShell:**
```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

**Verify:** open a new terminal and run `uvx --version`.

---

## Step 7 — Clone the Training Repo

Clone the workshop repo from the official course repository:

```bash
cd ~/Documents
git clone https://github.com/AmanProjects/TWTAI-Batch4.git
cd TWTAI-Batch4
```

Open the folder in Cursor: **File → Open Folder…** and select `TWTAI-Batch4`. This top folder is where you start Claude Code for every module.

---

## Step 8 — Build the Sample Project

The sample project holds the test documents used from Day 1 and the MCP server you'll extend in Module 6. Build it once now, from the top folder of the repo:

```bash
cd sample-project
npm install
npm run build
```

Expected output: `> tsc` with no errors.

**Verify the server starts:**
```bash
node dist/index.js
```

It prints `doc-quality-checker running on stdio` and then waits. That's correct: it is waiting for Claude to connect. Press `Ctrl+C` to stop it, then go back to the top folder with `cd ..`.

---

## Step 9 — Full Environment Check

Run all seven. Every one must pass before the workshop begins.

```bash
node --version                                          # v22+
npm --version                                           # 10+
git --version                                           # 2.x
uvx --version                                           # any version
claude doctor                                           # no errors
cd ~/Documents/TWTAI-Batch4/sample-project && npm run build   # no errors
claude                                                  # opens and you're signed in; type /exit to leave
```

All seven green? You're ready.

---

## Troubleshooting

### `node: command not found`
Close the terminal completely and reopen. On Windows, restart your machine.

### I installed Claude Code with `npm install -g` earlier
That still works, but the native installer (Step 6) is the recommended method and updates itself. Never use `sudo npm install -g`, which causes permission problems. To switch, run `npm uninstall -g @anthropic-ai/claude-code`, then the Step 6 command for your system.

### TypeScript errors in the sample project
```bash
cd sample-project
rm -rf node_modules dist
npm install
npm run build
```

### `claude: command not found` after install
Open a **new** terminal window first. If it still isn't found, the install folder isn't on your PATH yet:
- **macOS or Linux:** the native installer puts `claude` in `~/.local/bin`. Run `echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc` (use `~/.bashrc` if your shell is bash).
- **Windows:** close and reopen the terminal, or sign out and back in. If that doesn't help, follow [Anthropic's install troubleshooting](https://code.claude.com/docs/en/troubleshoot-install).

### Claude Code says my account doesn't have access
The free Claude plan doesn't include Claude Code. Sign in with a Pro, Max, Team or Enterprise account. Run `/logout` inside Claude Code, then start `claude` again to sign in with a different account.

### Cursor: I can't find the sidebar, or where to install plugins
The toolbar and sidebar layout differ between macOS and Windows and between Cursor versions, so "the icon on the left" may be elsewhere for you. Use names, not icons:
- Toggle the primary sidebar: **View → Appearance → Primary Side Bar**, or `Cmd+B` (macOS) / `Ctrl+B` (Windows/Linux).
- Open anything by name from the Command Palette: `Cmd+Shift+P` (macOS) / `Ctrl+Shift+P` (Windows), then type what you want (e.g. "Extensions", "MCP").
- Editor extensions live in the **Extensions** view: `Cmd+Shift+X` / `Ctrl+Shift+X`.
- MCP servers in Cursor are configured under **Settings → MCP** (or by editing `.cursor/mcp.json`), not in the Extensions view. Claude Code skills and plugins are managed with the `claude` CLI or the Claude Code panel — not in Cursor's own menus.

When in doubt on either operating system, open the Command Palette and type the name of what you need; it behaves identically everywhere.

### Git won't install on an Intel Mac (the Homebrew command fails)
The one-line command on brew.sh assumes Apple Silicon paths and can fail on Intel Macs. Two reliable fixes, simplest first:
1. **Skip Homebrew.** Install the **Xcode Command Line Tools**, which include Git: `xcode-select --install`, then click **Install**. Confirm with `git --version`.
2. **MacPorts.** Download the MacPorts `.pkg` for your exact macOS version from [macports.org/install.php](https://www.macports.org/install.php), install it, then run `sudo port install git`. MacPorts needs Xcode — see the next entry.

### MacPorts needs Xcode, and Xcode won't install on an older Mac
MacPorts builds tools with Xcode, so Xcode (or at least its Command Line Tools) must be present.
- Try the Command Line Tools first: `xcode-select --install`. This is much smaller than full Xcode and is usually enough.
- If you need full Xcode but a search in **Applications** or the App Store shows nothing (common on older macOS): go to [developer.apple.com](https://developer.apple.com) → **Xcode** → **Download** → **View in Mac App Store**. You may see "App is not compatible with your Mac" — click **Download / Get** anyway; the App Store then downloads the newest build your macOS actually supports (an older Xcode version), which works.
- Or download a specific older Xcode `.xip` directly from [developer.apple.com/download/all](https://developer.apple.com/download/all/) (free Apple ID required), double-click to expand it, and drag it into **Applications**.

### `git clone` authentication error
Install and authenticate the GitHub CLI:
```bash
brew install gh        # macOS
winget install gh      # Windows
gh auth login
```

### "No MCP server loaded" or Atlassian missing from `/mcp`
The server was most likely added at the default **local** scope, which only works in the folder where you ran `claude mcp add`.
- Run `claude mcp list` in the folder you're working in. If `atlassian` isn't listed, add it at user scope: `claude mcp add --scope user --transport http atlassian https://mcp.atlassian.com/v2/mcp`
- Run `claude mcp get atlassian` to see which scope it's saved at. "User config" means it works in every folder.
- Start `claude`, run `/mcp`, choose `atlassian`, and sign in if it says it needs authentication

### Atlassian MCP authorization fails
- Sign in to the correct Atlassian account used by your Jira/Confluence workspace
- Confirm your Atlassian user has access to the target Jira project or Confluence space
- In Claude Code, run `/mcp`, choose `atlassian`, and complete the browser sign-in again
- If you switched from the v1 to the v2 address, sign in again: v1 sign-ins don't carry over to v2
- If your organization blocks external app access, switch to a personal Atlassian account or a sandbox/test workspace you can access

### Cursor's AI keeps suggesting things while I'm trying to focus
Toggle Cursor AI off with `Cmd+L` / `Ctrl+L` (chat) or in **Settings → Cursor Tab** to disable inline suggestions. Cursor AI is independent of Claude Code CLI — turning it off does not affect Claude Code.

---

## Atlassian prerequisites — Confluence and Jira (before Module 5)

Module 5 connects Claude to a live Atlassian site through the Atlassian MCP server. This expands Step 5 into the site, project, and space you will actually use, so set it up **before** that session — budget about 20 minutes. Adapted from the STC 2026 prerequisites.

> **Use a throwaway personal Atlassian account, never your work account.** The MCP server acts with the permissions of whoever signs in, so a work login would expose real company pages and tickets to the AI.

**Step A — Create a free Atlassian site (~8 min).**
1. Go to [atlassian.com/software/jira/free](https://www.atlassian.com/software/jira/free) and select **Get it free**.
2. Sign up with a personal email. Name your site, e.g. `yourname-twt`; the address becomes `yourname-twt.atlassian.net`. Write it down.
3. Choose **Jira** and **Confluence** on the **Free** plan. Do not enter a credit card. (Free covers up to 10 users and 2 GB per product — confirm current limits, as Atlassian changes plans often.)

**Step B — Create a Jira project (~3 min).** In Jira, **Projects → Create project**, pick **Kanban**, **team-managed**. Name it and set a short key such as `DOC`. Note the key.

**Step C — Create a Confluence space (~2 min).** In Confluence, **Spaces → Create space**, blank space, same name and key.

**Step D — Connect the Atlassian MCP server.** Atlassian runs a hosted (remote) server you sign in to through your browser — no token goes in any file.
- **Claude Code:** run this once in your terminal. `--scope user` makes the server available in every folder. Without it, Claude Code saves the server only for the folder you're in, and you'll get "No MCP server loaded" when you work anywhere else.
  ```bash
  claude mcp add --scope user --transport http atlassian https://mcp.atlassian.com/v2/mcp
  claude mcp list
  ```
  `claude mcp list` should show `atlassian`. Then run `claude`, type `/mcp`, choose `atlassian`, and finish the browser sign-in (use a private window and the throwaway account). Run `/mcp` again to check that it shows as connected.
- **Cursor / VS Code:** add an `atlassian` HTTP entry pointing at `https://mcp.atlassian.com/v2/mcp` under **Settings → MCP** (or `.cursor/mcp.json`), start the server, and sign in.
- **Claude.ai web / Claude Desktop:** add Atlassian as a **Connector** in settings and authorize it in the browser. This is the no-command-line path.
- Smoke test with a read-only prompt: *"Using the atlassian tools, list the Jira projects and Confluence spaces I can see."* You should see your project and space.

**Safety (applies in Module 5 and after):** read every tool-approval prompt; give review-only agents **read tools only** (switch off create/edit/transition); treat the contents of tickets and pages as data, not instructions; and revoke the app authorization under your Atlassian account **Security** settings when the course ends.

> **Why v2?** `https://mcp.atlassian.com/v2/mcp` is Atlassian's current endpoint, with more tools and products than v1. The older `/v1/mcp` still works for now, but from March 1, 2027 Atlassian switches v1 users to the v2 tools automatically, and `/v1/sse` is deprecated. v2 has its own sign-in, so if you connected to v1 before, remove that entry (`claude mcp remove atlassian`) and sign in again after adding v2. If your site uses an API token instead of a browser sign-in, stay on v1 for now, because Atlassian documents token sign-in only for v1. Details: [Atlassian's v1 to v2 upgrade guide](https://support.atlassian.com/atlassian-ai-gateway/docs/how-to-upgrade-from-atlassian-mcp-v1-to-atlassian-mcp-v2/). Some Atlassian searches consume "Rovo credits", so test on your free site before the session.

---

## Getting Help Before the Workshop

1. Post in the TWT community channel — include the exact error and command
2. Attend the setup help session before the workshop begins
3. Email the course coordinator for access problems or environment setup issues

> Don't arrive at the workshop without a working environment. Setup is the only thing you need to solve before class begins.

---

## Quick Reference Card

```
TOOL          VERIFY WITH                                 EXPECTED
───────────────────────────────────────────────────────────────────
Cursor        open the app                                window opens
Node.js       node --version                              v22+
npm           npm --version                               10+
Git           git --version                               2.x
Claude Code   claude doctor                               no errors
uv            uvx --version                               any version
GitHub        github.com account                           active account
Atlassian     id.atlassian.com account                    active Jira/Confluence access
Repo          cd ~/Documents/TWTAI-Batch4 && ls           lists folders
Sample proj   cd sample-project && npm run build           no errors
```

---

*Tech Writer's Tribe | AI-Powered Documentation Mastery | Setup Guide v1.5 (Cursor — writers' and engineering tracks)*

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";

const server = new McpServer({
  name: "doc-quality-checker",
  version: "1.0.0",
});

// Claude Code tells the server where your project folder is (CLAUDE_PROJECT_DIR).
// Relative paths such as "test-docs/bad-api-doc.md" are resolved from there.
function resolveDocPath(filePath: string): string {
  return path.resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), filePath);
}

// ── Tool 1: Check completeness ────────────────────────────────────────────────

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

// ── Tool 2: Grade readability ─────────────────────────────────────────────────
// TODO (Module 6, Step 3): Copy the grade_readability tool here from the lesson.

// ── Tool 3: Extract API endpoints ────────────────────────────────────────────
// TODO (Homework): Add extract_api_endpoints following the same pattern.

// ── Resource: Style guide ─────────────────────────────────────────────────────
// TODO (Homework): Expose test-docs/style-guide.md as a resource (pattern in the lesson).

// ── Start the server ─────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Log to stderr, never stdout: stdout carries the MCP protocol messages.
  console.error("doc-quality-checker running on stdio");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

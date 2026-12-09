import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as fs from "fs";
import * as path from "path";

const server = new McpServer({
  name: "doc-quality-checker",
  version: "1.0.0",
});

// ── Tool 1: Check completeness ────────────────────────────────────────────────

server.tool(
  "check_doc_completeness",
  "Check if a documentation file has all required sections",
  {
    filePath: {
      type: "string",
      description: "Path to the documentation file to check",
    },
  },
  async ({ filePath }) => {
    const content = fs.readFileSync(filePath, "utf-8");
    const requiredSections = [
      "Description", "Authentication", "Parameters",
      "Response", "Errors", "Example"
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
server.tool(
  "grade_readability",
  "Grade the readability of a documentation file based on sentence length",
  {
    filePath: {
      type: "string",
      description: "Path to the documentation file to grade",
    },
  },
  async ({ filePath }) => {
    const content = fs.readFileSync(filePath, "utf-8");
    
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
// ── Tool 3: Extract API endpoints ────────────────────────────────────────────
// TODO (Homework): Add extract_api_endpoints following the same pattern.

// ── Resource: Style guide ─────────────────────────────────────────────────────
// TODO (Module 7): Expose your style-guide.md as a resource.

// ── Start the server ─────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);

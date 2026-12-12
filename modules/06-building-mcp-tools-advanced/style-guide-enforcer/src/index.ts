#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";

const server = new McpServer({
  name: "style-guide-enforcer",
  version: "1.0.0",
});

// Claude Code tells the server where your project folder is (CLAUDE_PROJECT_DIR).
// Relative paths are resolved from there.
function resolveDocPath(filePath: string): string {
  return path.resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), filePath);
}

// ── Tool 1: Check terminology ─────────────────────────────────────────────────

server.registerTool(
  "check_terminology",
  {
    title: "Check terminology",
    description: "Flag banned terms in a document and suggest approved alternatives from the team glossary",
    inputSchema: z.object({
      filePath: z.string().describe("Path to the documentation file to check"),
      glossaryPath: z.string().optional().describe("Path to the glossary JSON file (defaults to data/glossary.json)"),
    }),
  },
  async ({ filePath, glossaryPath }) => {
    const resolvedGlossary = glossaryPath
      ? resolveDocPath(glossaryPath)
      : path.join(__dirname, "../data/glossary.json");
    const content = fs.readFileSync(resolveDocPath(filePath), "utf-8");

    type GlossaryEntry = { banned: string; approved: string; note?: string };
    const glossary: GlossaryEntry[] = JSON.parse(fs.readFileSync(resolvedGlossary, "utf-8"));

    const violations = glossary
      .filter(({ banned }) => new RegExp(`\\b${banned}\\b`, "gi").test(content))
      .map(({ banned, approved, note }) => ({ found: banned, use_instead: approved, note }));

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

// ── Tool 2: Detect passive voice ──────────────────────────────────────────────

server.registerTool(
  "detect_passive_voice",
  {
    title: "Detect passive voice",
    description: "Find passive voice sentences in a documentation file and suggest revisions",
    inputSchema: z.object({
      filePath: z.string().describe("Path to the documentation file to check"),
    }),
  },
  async ({ filePath }) => {
    const content = fs.readFileSync(resolveDocPath(filePath), "utf-8");

    // Strip code blocks and inline code before analysis
    const plainText = content
      .replace(/```[\s\S]*?```/g, "")
      .replace(/`[^`]+`/g, "")
      .replace(/#+\s/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

    // Common passive voice patterns: "is/are/was/were/has been/have been + past participle"
    const passivePattern = /\b(is|are|was|were|has been|have been|will be|can be|should be|must be)\s+\w+ed\b/i;
    const sentences = plainText.split(/[.!?]+/).filter(s => s.trim().length > 10);

    const passiveSentences = sentences
      .filter(s => passivePattern.test(s))
      .map(s => s.trim().replace(/\n/g, " "));

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          file: filePath,
          passive_sentences_found: passiveSentences.length,
          sentences: passiveSentences,
          tip: "Rewrite using active voice: name the subject doing the action.",
          status: passiveSentences.length === 0 ? "PASS" : "REVIEW_RECOMMENDED"
        }, null, 2)
      }]
    };
  }
);

// ── Tool 3: Validate document structure ───────────────────────────────────────

server.registerTool(
  "validate_doc_structure",
  {
    title: "Validate doc structure",
    description: "Check that a document has all required sections for its doc type (how-to, reference, tutorial, release-note)",
    inputSchema: z.object({
      filePath: z.string().describe("Path to the documentation file to validate"),
      docType: z.string().describe("The type of document: how-to | reference | tutorial | release-note"),
      rulesPath: z.string().optional().describe("Path to the structure rules JSON file (defaults to data/structure-rules.json)"),
    }),
  },
  async ({ filePath, docType, rulesPath }) => {
    const resolvedRules = rulesPath
      ? resolveDocPath(rulesPath)
      : path.join(__dirname, "../data/structure-rules.json");
    const content = fs.readFileSync(resolveDocPath(filePath), "utf-8");

    type StructureRules = Record<string, { required: string[]; optional: string[] }>;
    const rules: StructureRules = JSON.parse(fs.readFileSync(resolvedRules, "utf-8"));

    if (!rules[docType]) {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            error: `Unknown doc type: "${docType}". Valid types: ${Object.keys(rules).join(", ")}`
          }, null, 2)
        }],
        isError: true
      };
    }

    const { required, optional } = rules[docType];
    const headings = (content.match(/^#{1,3}\s+.+/gm) || []).map(h => h.replace(/^#+\s+/, "").toLowerCase());

    const missingRequired = required.filter(
      section => !headings.some(h => h.includes(section.toLowerCase()))
    );
    const presentOptional = optional.filter(
      section => headings.some(h => h.includes(section.toLowerCase()))
    );

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          file: filePath,
          doc_type: docType,
          missing_required_sections: missingRequired,
          present_optional_sections: presentOptional,
          required_score: `${required.length - missingRequired.length}/${required.length}`,
          status: missingRequired.length === 0 ? "COMPLETE" : "INCOMPLETE"
        }, null, 2)
      }]
    };
  }
);

// ── Resource: Glossary ────────────────────────────────────────────────────────

server.registerResource(
  "glossary",
  "style-guide://glossary",
  {
    title: "Glossary",
    description: "The approved terms list (banned term → approved alternative) as JSON",
    mimeType: "application/json",
  },
  async (uri) => {
    const glossaryPath = path.join(__dirname, "../data/glossary.json");
    const content = fs.readFileSync(glossaryPath, "utf-8");
    return {
      contents: [{
        uri: uri.href,
        mimeType: "application/json",
        text: content
      }]
    };
  }
);

// ── Resource: Structure rules ─────────────────────────────────────────────────

server.registerResource(
  "structure-rules",
  "style-guide://structure-rules",
  {
    title: "Structure rules",
    description: "Required and optional sections per doc type as JSON",
    mimeType: "application/json",
  },
  async (uri) => {
    const rulesPath = path.join(__dirname, "../data/structure-rules.json");
    const content = fs.readFileSync(rulesPath, "utf-8");
    return {
      contents: [{
        uri: uri.href,
        mimeType: "application/json",
        text: content
      }]
    };
  }
);

// ── Start the server ──────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Log to stderr, never stdout: stdout carries the MCP protocol messages.
  console.error("style-guide-enforcer running on stdio");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

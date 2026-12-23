import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { NAME, TITLE, VERSION } from "./meta.js";
import { registerDesignTokens } from "./tools/design-tokens.js";
import { registerExtractPalette } from "./tools/extract-palette.js";
import { registerPaletteVariants } from "./tools/palette-variants.js";

export function createServer(): McpServer {
  const server = new McpServer({
    name: NAME,
    title: TITLE,
    version: VERSION,
  });

  registerExtractPalette(server);
  registerPaletteVariants(server);
  registerDesignTokens(server);
  return server;
}

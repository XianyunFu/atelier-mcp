#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { printHelp, runDemo } from "./cli.js";
import { NAME, VERSION } from "./meta.js";
import { createServer } from "./server.js";

async function startServer(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`${NAME} running on stdio`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0];

  if (command === "--help" || command === "-h") {
    printHelp();
    return;
  }
  if (command === "--version" || command === "-v") {
    process.stdout.write(`${VERSION}\n`);
    return;
  }
  if (command === "demo") {
    const code = await runDemo(args[1]);
    process.exitCode = code;
    return;
  }
  if (command && !command.startsWith("-")) {
    process.stderr.write(`我不认识这个命令：${command}。试试 ${NAME} --help。\n`);
    process.exitCode = 1;
    return;
  }

  await startServer();
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});

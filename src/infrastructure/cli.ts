import "dotenv/config";
import { resolve } from "node:path";
import { OutputFormat } from "../adapters/presenters/ExpensePresenter.js";
import { StorageType, createContainer } from "./container.js";

function parseFlag(args: string[], prefix: string): string | undefined {
  const found = args.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  const formatArg = parseFlag(args, "--format=");
  const storageArg = parseFlag(args, "--storage=");

  const outputFormat: OutputFormat =
    formatArg === "json" || process.env.OUTPUT_FORMAT === "json" ? "json" : "text";
  const storageType: StorageType =
    storageArg === "memory" || process.env.STORAGE_TYPE === "memory" ? "memory" : "file";
  const dataFilePath = resolve(process.env.DATA_FILE ?? "./data/expense-tracker.json");

  const { controller } = createContainer({
    storageType,
    dataFilePath,
    outputFormat,
  });

  const result = await controller.run(args);
  if (result.exitCode === 0) {
    console.log(result.output);
  } else {
    console.error(result.output);
  }
  process.exitCode = result.exitCode;
}

void main();

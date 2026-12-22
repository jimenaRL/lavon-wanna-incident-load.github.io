import { readFile } from "node:fs/promises";
import path from "node:path";

const dataDirectory = path.join(process.cwd(), "src", "data");

async function readJson(fileName) {
  const filePath = path.join(dataDirectory, fileName);

  try {
    const source = await readFile(filePath, "utf8");
    return JSON.parse(source);
  } catch (error) {
    throw new Error(`Unable to load ${fileName}: ${error.message}`, {
      cause: error,
    });
  }
}

function assertObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} must be an object`);
  }
}

function assertArray(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array`);
  }
}

function validateContent(site, bakes, hours, specials) {
  assertObject(site, "site.json");
  assertArray(site.navigation, "site.json navigation");
  assertArray(bakes, "bakes.json");
  assertObject(hours, "hours.json");
  assertArray(hours.openDays, "hours.json openDays");
  assertArray(hours.schedule, "hours.json schedule");
  assertObject(specials, "specials.json");
  assertArray(specials.weeks, "specials.json weeks");

  specials.weeks.forEach((week, index) => {
    assertObject(week, `specials.json weeks[${index}]`);
    assertArray(week.items, `specials.json weeks[${index}] items`);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(week.week)) {
      throw new Error(
        `specials.json weeks[${index}] week must use YYYY-MM-DD`,
      );
    }
  });

  if (
    typeof hours.openMinutes !== "number" ||
    typeof hours.closeMinutes !== "number"
  ) {
    throw new Error("hours.json opening and closing times must be numbers");
  }
}

export async function loadContent() {
  const [site, bakes, hours, specials] = await Promise.all([
    readJson("site.json"),
    readJson("bakes.json"),
    readJson("hours.json"),
    readJson("specials.json"),
  ]);

  validateContent(site, bakes, hours, specials);

  return { site, bakes, hours, specials };
}

import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { MongoClient } from "mongodb";

const port = 27018;
const dbPath = path.join(process.cwd(), ".mongo-data");
const mongodCandidates = [
  "C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe",
  "C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe",
  "mongod",
];

function isPortOpen() {
  return new Promise((resolve) => {
    const socket = net.connect({ host: "127.0.0.1", port }, () => {
      socket.end();
      resolve(true);
    });
    socket.on("error", () => resolve(false));
  });
}

function findMongod() {
  for (const candidate of mongodCandidates) {
    if (candidate === "mongod" || existsSync(candidate)) return candidate;
  }
  throw new Error("mongod.exe not found. Install MongoDB Community Server.");
}

async function waitForPort() {
  for (let i = 0; i < 40; i++) {
    if (await isPortOpen()) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`MongoDB did not start on port ${port}`);
}

async function ensureReplicaSet() {
  const client = new MongoClient(
    `mongodb://127.0.0.1:${port}/?directConnection=true`
  );
  await client.connect();
  const admin = client.db("admin");
  try {
    await admin.command({ replSetGetStatus: 1 });
  } catch {
    await admin.command({
      replSetInitiate: {
        _id: "rs0",
        members: [{ _id: 0, host: `127.0.0.1:${port}` }],
      },
    });
  }

  for (let i = 0; i < 40; i++) {
    const hello = await admin.command({ hello: 1 });
    if (hello.isWritablePrimary) {
      await client.close();
      return;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  await client.close();
  throw new Error("Local MongoDB replica set did not become primary");
}

if (!(await isPortOpen())) {
  mkdirSync(dbPath, { recursive: true });
  const mongod = findMongod();
  const child = spawn(
    mongod,
    [
      "--dbpath",
      dbPath,
      "--port",
      String(port),
      "--replSet",
      "rs0",
      "--bind_ip",
      "127.0.0.1",
      "--logpath",
      path.join(dbPath, "mongod.log"),
    ],
    { detached: true, stdio: "ignore" }
  );
  child.unref();
  await waitForPort();
}

await ensureReplicaSet();
console.log(`Local MongoDB replica set ready on mongodb://127.0.0.1:${port}`);
console.log("Open that URI in MongoDB Compass.");

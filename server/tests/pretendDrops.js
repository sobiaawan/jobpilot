import { createRequire } from "node:module";

// Cuts the connection to the test database at an exact moment, like bad internet does.
// All database commands go through this one function of the "pg" package.
const pg = createRequire(import.meta.resolve("@prisma/adapter-pg"))("pg");
const realQuery = pg.Client.prototype.query;

let drops = [];
let isDown = false;
let silentSocket = null;

// The database does its work, but we never hear about it.
// "pg" calls a function at the end, or returns a promise if there is no such function.
function cutAfter(client, args) {
  const error = new Error("Connection terminated unexpectedly");
  const cut = () => client.connection.stream.destroy();
  if (typeof args.at(-1) !== "function") {
    return realQuery.apply(client, args).then(() => {
      cut();
      throw error;
    });
  }
  const callback = args.pop();
  return realQuery.call(client, ...args, () => {
    cut();
    callback(error);
  });
}

pg.Client.prototype.query = function (config, ...rest) {
  const socket = this.connection.stream;
  const drop = drops.find(({ command }) => command.test(config.text ?? config));
  if (drop) drops = drops.filter((other) => other !== drop);
  if (drop?.staysDown) isDown = true;

  if (isDown || drop?.moment === "before") socket.destroy();
  if (drop?.moment === "silent") {
    socket.write = () => true; // from here on, nothing is sent, and nobody notices
    silentSocket = socket;
  }
  if (drop?.moment === "after") return cutAfter(this, [config, ...rest]);
  return realQuery.call(this, config, ...rest);
};

export const SAVE_RESULT = /^INSERT INTO .*"Application"/;
export const COUNT_CHECK = /^INSERT INTO .*"AiRequest"/;

export const pretendDrops = {
  before: (command) => drops.push({ command, moment: "before" }),
  after: (command) => drops.push({ command, moment: "after" }),
  silentFrom: (command) => drops.push({ command, moment: "silent" }),
  staysDownFrom: (command) => drops.push({ command, moment: "before", staysDown: true }),
  comesBack() {
    isDown = false;
    silentSocket?.destroy();
  },
  areUsed: () => drops.length === 0,
  reset() {
    drops = [];
    isDown = false;
  },
};

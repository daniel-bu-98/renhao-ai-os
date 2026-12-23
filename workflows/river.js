import { createHook, getWritable, sleep } from "workflow";
import { change, createRoom } from "../lib/river/room.mjs";

async function update(previous, command) {
  "use step";
  const room = previous ?? createRoom(command);
  const error = previous ? change(room, command) : null;
  return { room, id: command.id, error };
}

async function publish(snapshot) {
  "use step";
  const writer = getWritable().getWriter();
  try {
    await writer.write(snapshot);
  } finally {
    writer.releaseLock();
  }
}

// A single consumer serializes a table across serverless function instances.
// Publish only after the deal is durable, so retrying publication cannot redeal.
export async function river(token, initial) {
  "use workflow";
  const inbox = createHook({ token });
  const end = sleep("8h").then(() => null);
  let snapshot = await update(null, initial);
  while (true) {
    await publish(snapshot);
    if (!snapshot.room.members.length) return;
    const command = await Promise.race([inbox, end]);
    if (!command) return;
    snapshot = await update(snapshot.room, command);
  }
}

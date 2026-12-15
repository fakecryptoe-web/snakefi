/**
 * Authoritative Classic Slither room — run: npm run game-server
 * Binds WS on PORT_GAME or 3848.
 */
import { WebSocketServer, type WebSocket } from "ws";
import { SLITHER_TICK_HZ } from "../../src/game/slither/config";
import { SlitherSimulation } from "../../src/game/slither/simulation";
import type { WormId } from "../../src/game/slither/worm";

const PORT = Number(process.env.PORT_GAME ?? 3848);
const TICK_MS = 1000 / SLITHER_TICK_HZ;

type Client = {
  id: WormId;
  ws: WebSocket;
  name: string;
  skinId: string;
  color: string;
  belly: string;
  aim: number;
  boost: boolean;
};

const sim = new SlitherSimulation();
const clients = new Map<WebSocket, Client>();

function broadcast(obj: unknown) {
  const raw = JSON.stringify(obj);
  for (const c of clients.keys()) {
    if (c.readyState === c.OPEN) c.send(raw);
  }
}

function snapshot() {
  return {
    t: sim.time,
    worms: sim.listWorms().map((w) => w.toSnapshot()),
    pellets: sim.pellets.pellets.map((p) => ({
      id: p.id,
      x: p.x,
      y: p.y,
      value: p.value,
      color: p.color,
      size: p.size,
    })),
  };
}

const wss = new WebSocketServer({ port: PORT, host: "0.0.0.0" });
console.log(`[slither] ws://0.0.0.0:${PORT} tick=${SLITHER_TICK_HZ}hz`);

wss.on("connection", (ws) => {
  const client: Client = {
    id: "pending",
    ws,
    name: "Snake",
    skinId: "snow-coil",
    color: "#9CEBFF",
    belly: "#5fb8d4",
    aim: 0,
    boost: false,
  };
  clients.set(ws, client);

  ws.send(JSON.stringify({ type: "welcome", snapshot: snapshot() }));

  ws.on("message", (buf) => {
    try {
      const msg = JSON.parse(buf.toString()) as {
        type: string;
        name?: string;
        skinId?: string;
        color?: string;
        belly?: string;
        aim?: number;
        boost?: boolean;
      };
      if (msg.type === "hello") {
        client.name = (msg.name ?? "Snake").slice(0, 16);
        client.skinId = msg.skinId ?? client.skinId;
        client.color = msg.color ?? client.color;
        client.belly = msg.belly ?? client.belly;
        const w = sim.addPlayer(client.name, client.skinId, client.color, client.belly);
        client.id = w.id;
        ws.send(JSON.stringify({ type: "joined", id: w.id, snapshot: snapshot() }));
        return;
      }
      if (msg.type === "input") {
        client.aim = Number(msg.aim) || 0;
        client.boost = !!msg.boost;
        const w = sim.worms.get(client.id);
        if (w && !w.dead) {
          w.input.aimAngle = client.aim;
          w.input.boost = client.boost;
        }
      }
    } catch {
      /* ignore malformed */
    }
  });

  ws.on("close", () => {
    const c = clients.get(ws);
    clients.delete(ws);
    if (c) {
      const w = sim.worms.get(c.id);
      if (w) sim.killWorm(w, null);
    }
  });
});

setInterval(() => {
  for (const c of clients.values()) {
    const w = sim.worms.get(c.id);
    if (w && !w.dead) {
      w.input.aimAngle = c.aim;
      w.input.boost = c.boost;
    }
  }
  sim.step(1 / SLITHER_TICK_HZ);
  broadcast({ type: "state", ...snapshot() });
}, TICK_MS);
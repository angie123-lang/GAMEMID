const http = require("node:http");
const { WebSocket, WebSocketServer } = require("ws");

const port = Number(process.env.PORT) || 8080;
const roomCodeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const remoteInputCodes = new Set([
  "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter"
]);
const rooms = new Map();
const clients = new WeakMap();

const server = http.createServer((request, response) => {
  const path = new URL(request.url, "http://localhost").pathname;
  if (request.method === "GET" && path === "/health") {
    response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ status: "ok", rooms: rooms.size }));
    return;
  }

  response.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
  response.end("Metal Slug Mini online server");
});

const webSocketServer = new WebSocketServer({
  noServer: true,
  maxPayload: 64 * 1024
});

function send(socket, message) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
  }
}

function sendError(socket, message) {
  send(socket, { type: "error", message });
}

function randomRoomCode() {
  let code = "";
  for (let index = 0; index < 6; index++) {
    code += roomCodeAlphabet[Math.floor(Math.random() * roomCodeAlphabet.length)];
  }
  return code;
}

function createRoom(host) {
  let code = randomRoomCode();
  while (rooms.has(code)) code = randomRoomCode();

  const room = { code, host, guest: null };
  rooms.set(code, room);
  clients.set(host, { room, role: "host" });
  send(host, { type: "room-created", roomCode: code });
}

function joinRoom(guest, message) {
  const code = typeof message.roomCode === "string"
    ? message.roomCode.trim().toUpperCase()
    : "";
  const room = rooms.get(code);
  if (!room || room.guest) {
    sendError(guest, room ? "La sala ya está llena." : "No se encontró esa sala.");
    return;
  }

  const character = Number.isInteger(message.character) &&
    message.character >= 0 && message.character <= 2
    ? message.character
    : 1;
  room.guest = guest;
  clients.set(guest, { room, role: "guest" });
  send(guest, { type: "joined", roomCode: code });
  send(room.host, { type: "peer-joined", character });
}

function cleanInput(input) {
  const clean = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return clean;
  for (const [code, pressed] of Object.entries(input)) {
    if (remoteInputCodes.has(code)) clean[code] = pressed === true;
  }
  return clean;
}

function disconnect(socket) {
  const client = clients.get(socket);
  if (!client) return;

  const { room, role } = client;
  if (role === "host") {
    if (room.guest) {
      send(room.guest, { type: "host-left" });
      room.guest.close(1000, "Host disconnected");
      clients.delete(room.guest);
    }
    rooms.delete(room.code);
  } else {
    room.guest = null;
    send(room.host, { type: "peer-left" });
  }
  clients.delete(socket);
}

webSocketServer.on("connection", socket => {
  socket.on("message", data => {
    let message;
    try {
      message = JSON.parse(data.toString());
    } catch {
      sendError(socket, "El mensaje recibido no es válido.");
      return;
    }
    if (!message || typeof message.type !== "string") {
      sendError(socket, "El mensaje recibido no es válido.");
      return;
    }

    if (message.type === "create" && !clients.has(socket)) {
      createRoom(socket);
      return;
    }
    if (message.type === "join" && !clients.has(socket)) {
      joinRoom(socket, message);
      return;
    }

    const client = clients.get(socket);
    if (!client) {
      sendError(socket, "Primero crea una sala o únete con un código.");
      return;
    }

    const peer = client.role === "host" ? client.room.guest : client.room.host;
    if (!peer || peer.readyState !== WebSocket.OPEN) return;

    if (client.role === "host" && message.type === "start") {
      const selectedCharacter = Number.isInteger(message.selectedCharacter) &&
        message.selectedCharacter >= 0 && message.selectedCharacter <= 2
        ? message.selectedCharacter
        : 0;
      send(peer, { type: "start", selectedCharacter });
      return;
    }

    if (client.role === "host" && message.type === "snapshot") {
      if (message.state && typeof message.state === "object") {
        send(peer, { type: "snapshot", state: message.state });
      }
      return;
    }

    if (client.role === "guest" && message.type === "input") {
      send(peer, { type: "input", keys: cleanInput(message.keys) });
      return;
    }

    if (client.role === "guest" && message.type === "character") {
      const character = Number.isInteger(message.character) &&
        message.character >= 0 && message.character <= 2
        ? message.character
        : 1;
      send(peer, { type: "character", character });
      return;
    }

    if (client.role === "guest" && message.type === "action" &&
        message.action === "grenade") {
      send(peer, { type: "action", action: "grenade" });
      return;
    }

    sendError(socket, "Ese mensaje no está permitido en esta sala.");
  });

  socket.on("close", () => disconnect(socket));
  socket.on("error", error => {
    console.error("WebSocket connection error:", error.message);
  });
});

server.on("upgrade", (request, socket, head) => {
  const path = new URL(request.url, "http://localhost").pathname;
  if (path !== "/ws") {
    socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
    socket.destroy();
    return;
  }

  webSocketServer.handleUpgrade(request, socket, head, upgradedSocket => {
    webSocketServer.emit("connection", upgradedSocket, request);
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Metal Slug Mini online server listening on ${port}`);
});

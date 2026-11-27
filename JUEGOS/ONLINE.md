# Metal Slug Mini online

GitHub Pages hosts the game files; it cannot run the WebSocket server. Deploy
this repository as a separate Node.js web service on Render (or another host
that supports persistent WebSocket connections).

## Deploy the server to Render

1. Push the game folder to a GitHub repository.
2. In Render, create a **Web Service** connected to that repository.
3. Use the repository root as the service root directory.
4. Set the build command to `npm install` and the start command to `npm start`.
5. After deployment, copy the service URL, for example
   `https://metal-slug-online.onrender.com`.

The server exposes `/health` for service checks and accepts WebSocket
connections at `/ws`. The game converts the HTTPS service URL to a secure
WebSocket URL automatically.

## Publish the game with GitHub Pages

1. In the GitHub repository settings, enable **Pages** for the branch and
   folder containing `metal_slug_mini.html` and the `img` directory.
2. Open the published `metal_slug_mini.html` page on both computers.
3. Paste the Render service URL into **URL del servidor de Render** on both.
4. The first player creates a room and shares the six-character code.
5. The second player selects a character, enters the code, and joins.
6. When the host sees the connection status, they start the mission.

The host runs the game simulation. The other player sends controls to the host
and receives the shared game state. P1 uses WASD, Space, and K; P2 uses the
arrow keys, Enter, and Right Shift. On touch devices, the on-screen controls
also map to the remote P2 controls automatically.

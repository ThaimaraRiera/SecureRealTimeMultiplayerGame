require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');

const fccTestingRoutes = require('./routes/fcctesting.js');
const runner = require('./test-runner.js');

const app = express();
const server = http.createServer(app);
const io = socketio(server);

// Security headers per user stories (Helmet v3 APIs)
app.use(helmet.noSniff());
app.use(helmet.xssFilter());
app.use(helmet.noCache());
app.use(helmet.hidePoweredBy({ setTo: 'PHP 7.4.3' }));

app.use('/public', express.static(process.cwd() + '/public'));
app.use('/assets', express.static(process.cwd() + '/assets'));

app.use(cors({ origin: '*' }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.route('/').get(function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// For FCC testing purposes
fccTestingRoutes(app);

// 404
app.use(function (req, res, next) {
  res.status(404).type('text').send('Not Found');
});

// Game state
const players = {};
const collectibles = {};
const WIDTH = 800;
const HEIGHT = 600;

// Helper to create a collectible at a random place
function spawnCollectible() {
  const id = Math.random().toString(36).slice(2);
  collectibles[id] = { id, x: Math.floor(Math.random()*WIDTH), y: Math.floor(Math.random()*HEIGHT), value: 1 };
  return collectibles[id];
}
spawnCollectible();

io.on('connection', (socket) => {
  // Initialize player
  players[socket.id] = { id: socket.id, x: 50, y: 50, score: 0 };

  // Send initial state
  socket.emit('init', { selfId: socket.id, players, collectibles });

  socket.on('move', (dir) => {
    const p = players[socket.id];
    if (!p) return;
    if (dir === 'left') p.x -= 5;
    if (dir === 'right') p.x += 5;
    if (dir === 'up') p.y -= 5;
    if (dir === 'down') p.y += 5;
    // keep in bounds
    p.x = Math.max(0, Math.min(WIDTH, p.x));
    p.y = Math.max(0, Math.min(HEIGHT, p.y));

    // Check collectible collision
    Object.keys(collectibles).forEach((cid) => {
      const c = collectibles[cid];
      const dx = p.x - c.x;
      const dy = p.y - c.y;
      if (Math.abs(dx) < 20 && Math.abs(dy) < 20) {
        p.score += c.value;
        delete collectibles[cid];
        spawnCollectible();
      }
    });

    io.emit('state', { players, collectibles });
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    io.emit('state', { players, collectibles });
  });
});

// Start server
const portNum = process.env.PORT || 3000;
server.listen(portNum, () => {
  console.log('Listening on port ' + portNum);
  if (process.env.NODE_ENV === 'test') {
    console.log('Running Tests...');
    setTimeout(function () {
      try {
        runner.run();
      } catch (e) {
        console.log('Tests are not valid:');
        console.error(e);
      }
    }, 1500);
  }
});

module.exports = app;

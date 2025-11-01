import Player from './Player.mjs';
import Collectible from './Collectible.mjs';

const socket = io();
const canvas = document.getElementById('game-window');
const ctx = canvas.getContext('2d');

let selfId = null;
let players = {};
let collectibles = {};

function draw() {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  Object.values(collectibles).forEach(c => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 8, 0, Math.PI*2);
    ctx.fill();
  });
  Object.values(players).forEach(p => {
    ctx.fillRect(p.x-5, p.y-5, 10, 10);
  });
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

socket.on('init', (state) => {
  selfId = state.selfId;
  players = state.players;
  collectibles = state.collectibles;
});

socket.on('state', (state) => {
  players = state.players;
  collectibles = state.collectibles;
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') socket.emit('move', 'left');
  if (e.key === 'ArrowRight') socket.emit('move', 'right');
  if (e.key === 'ArrowUp') socket.emit('move', 'up');
  if (e.key === 'ArrowDown') socket.emit('move', 'down');
});

export { Player, Collectible };

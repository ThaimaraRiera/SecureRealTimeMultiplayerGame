class Player {
  constructor({ x, y, score, id }) {
    this.x = x || 0;
    this.y = y || 0;
    this.score = score || 0;
    this.id = id || '';
  }

  movePlayer(direction, amount) {
    if (direction === 'right') this.x += amount;
    if (direction === 'left') this.x -= amount;
    return { x: this.x, y: this.y };
  }

  collision(obj) {
    if (!obj) return false;
    return this.x === obj.x && this.y === obj.y;
  }

  calculateRank(arr) {
    const total = Array.isArray(arr) ? arr.length : 0;
    const sorted = (arr || []).slice().sort((a, b) => b.score - a.score);
    const idx = sorted.findIndex(p => p.id === this.id);
    const rank = idx === -1 ? total : idx + 1;
    return `Rank: ${rank}/${total}`;
  }
}
export default Player;

class Collectible {
  constructor({ x, y, value, id }) {
    this.x = x || 0;
    this.y = y || 0;
    this.value = value || 1;
    this.id = id || '';
  }
}
export default Collectible;

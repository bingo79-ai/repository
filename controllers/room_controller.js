const { rooms } = require('../sockets/index');

const getRoooms = (req, res) => {
  res.json(Object.values(rooms));
}

module.exports = { getRoooms };
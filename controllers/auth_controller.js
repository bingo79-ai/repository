const { createUser, getUserByUsername } = require("../models/models");
const bcrypt = require("bcrypt");

const signup = async (req, res) => {
  const { username, password } = req.body;
  try {
    const exists = await getUserByUsername(username);
    if (exists) {
      return res.json({ success: false, message: "Username exists" });
    }

    const id = await createUser(username, password);
    res.json({ success: true, id, username });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
}

const signin = async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await getUserByUsername(username);
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ success: false, message: "Wrong password" });
    res.json({ success: true, id: user.id, username: user.username });
  } catch (err) {
    res.status(SERVER_ERROR.status).json({
      SERVER_ERROR // remove status
    });
  }
}

module.exports = { signin, signup }
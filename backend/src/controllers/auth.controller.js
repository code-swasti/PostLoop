const user = require("../models/User.model.js");

exports.registerUser = async (req, res) => {
  res.send("Register API working");
};

exports.loginUser = async (req, res) => {
  res.send("Login API working");
};

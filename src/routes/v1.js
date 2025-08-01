const v1 = require("express").Router();
const chatRoute = require("./chatRoute");

v1.use(chatRoute);
module.exports = v1;

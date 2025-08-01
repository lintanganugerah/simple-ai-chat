const Router = require("express").Router();
const v1 = require("./v1");

Router.use("/api/v1", v1);
Router.get("/", (req, res) => {
  res.render("index");
});

module.exports = Router;

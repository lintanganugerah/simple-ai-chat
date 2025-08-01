const express = require("express");
const helmet = require("helmet");
const router = require("./routes/router");
const { sendHttpResFormatted } = require("./utils/sendResFormatted");

const app = express();

app.set("view engine", "ejs");
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(router);

app.use((err, req, res, next) => {
  console.error(err.stack);
  sendHttpResFormatted({ res: res, msg: "Something Went Wrong", status: 500 });
});

module.exports = app;

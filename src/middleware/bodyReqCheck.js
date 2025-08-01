const { sendHttpResFormatted } = require("../utils/sendResFormatted");

function bodyReqCheck(req, res, next) {
  const body = req.body;
  if (!body) {
    sendHttpResFormatted({ res: res, msg: "Body must not empty", status: 400 });
  }

  next();
}

module.exports = bodyReqCheck;

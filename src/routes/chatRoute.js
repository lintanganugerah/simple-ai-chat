const router = require("express").Router();
const { sendHttpResFormatted } = require("../utils/sendResFormatted");
const handler = require("../handler/chatHandler");
const bodyReqCheck = require("../middleware/bodyReqCheck");

router.get("/chat", (_, res) => {
  sendHttpResFormatted({
    res: res,
    msg: "Chat Endpoint Running!",
    status: 200,
  });
});

router.post("/chat", bodyReqCheck, handler.startChat);

module.exports = router;

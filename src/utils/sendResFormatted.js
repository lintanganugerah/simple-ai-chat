function sendHttpResFormatted(
  { res, status = 200, msg = undefined, data = undefined, err = undefined },
  otherCustomResponse = {}
) {
  if (typeof otherCustomResponse != "object") {
    console.log(otherCustomResponse, typeof otherCustomResponse);
    throw Error("Options must be key value pair {}");
  }
  const response = {
    message: msg,
    data: data,
    err: err,
    ...otherCustomResponse,
  };
  res.status(status).send(response);
}

function sendSSEResFormatted({ message, event, res }) {
  if (res.writableEnded) return;
  if (event) {
    res.write(`event:${event}\n`);
  }
  res.write(`data:${message}\n`);
}

module.exports = { sendHttpResFormatted, sendSSEResFormatted };

const Joi = require("joi");

module.exports = Joi.object({
  message: Joi.string().max(1000).required(),
});

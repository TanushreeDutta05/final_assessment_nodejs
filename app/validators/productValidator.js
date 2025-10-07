const Joi = require('joi');

module.exports = Joi.object({
    name: Joi.string().trim().required(),
    category: Joi.string().trim().required(),
    description: Joi.string().trim().required(),
});
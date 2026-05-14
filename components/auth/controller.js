const { encryptPassword } = require("../../utility/crypto/crypto");
const db = require("../../db");
const queryBuilder = require("../../utility/queryBuilder");
const jwt = require("../../utility/jwt")
const { send } = require("../../utility/apiResponse");
const { ERROR_CODE } = require("../../utility/constants/apiResponse");

module.exports = {
    signup: async (req, res) => {
        try {
            const payload = req.body;
            payload.password = encryptPassword(payload.password);
            let table = "tenants";
            const queryObject = queryBuilder.insert(payload, table)
            console.log(queryObject)
            const { rows: [insertedId] } = await db.buildQuery(queryObject.query, queryObject.values)
            send({ ...payload, ...insertedId }, res)
        } catch (err) {
            const message = err.message.split(" ");
            message.pop();
            send(new Error(ERROR_CODE.INTERNAL_SERVER_ERROR), res)
        }
    },
    signin: async (req, res) => {
        const payload = req.body;
        payload.password = encryptPassword(payload.password).toString()
        const { rowCount, rows: [ row] } = await db.buildQuery([payload.email, payload.password])
        if (rowCount) {
            const token = jwt.generateToken(row)
              // Secondary query to fetch the additional data
              const industryId = row.industry_id;

            send({ token, industryId }, res)
        } else {
            send(new Error(ERROR_CODE.AUTHENTICATION_ERROR), res)
        }
    }
}

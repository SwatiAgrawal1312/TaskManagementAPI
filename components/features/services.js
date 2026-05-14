const db = require("../../db");
const { ERROR_CODE } = require("../../utility/constants");
const queryBuilder = require("../../utility/queryBuilder");

module.exports = {
     create: async (payload) => {
        try {
            const queryObject = await queryBuilder.insert(payload, 'features');
            const { rows: [insertedId] } = await db.buildQuery(queryObject.query, queryObject.values);
            const result = {
                id: insertedId.id,
                ...payload
            };
    
            return result;
        } catch (err) {
            console.error(err);
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },
    fetchall: async () => {
        try {
            const { rows } = await db.buildQuery(`select * from features`)
            return rows;
        } catch (err) {
            console.log(err);
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR)
        }
    },
   update: async (payload, id) => {
    try {
        const { feature_name, feature_key } = payload;
        const query = `
            UPDATE features
            SET
                feature_name = $1,
                feature_key = $2
            WHERE id = $3
            RETURNING *;
        `;

        const values = [
            feature_name,
            feature_key,
            id
        ];

        const { rows, rowCount } = await db.buildQuery(query, values);

        return {
            data: rows[0],
            updatedCount: rowCount
        };

    } catch (err) {

        console.log(err);

        if (err.code == 23505) {
            return new Error(ERROR_CODE.DUPLICATE_RECORD);
        }

        return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }
},
   fetchById: async (id) => {
        try {
            const { rows: [tenant] } = await db.buildQuery(`select * from features where id = $1`, {id});
            return tenant;
        } catch (err) {
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },
    delete: async (id) => {
        try {
            const { rowCount } = await db.buildQuery(`delete from features where id = $1`, {id});
            return { rowCount };
        } catch (err) {
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },
}

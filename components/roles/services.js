const db = require("../../db");
const { ERROR_CODE } = require("../../utility/constants");
const queryBuilder= require("../../utility/queryBuilder");

module.exports = {

     create: async (payload) => {
    const client = await db.pool.connect();
    try {
      await client.query("BEGIN");

      // Insert into roles table
      const queryObject = await queryBuilder.insert({ role_name: payload.role_name ,description:payload.description}, "roles", ["id"]);
      const { rows } = await client.query(queryObject.query, queryObject.values);
      const roleId = rows[0]?.id;

      // Insert feature mappings
      if (payload.featuresArray && payload.featuresArray.length > 0) {
        for (const f of payload.featuresArray) {
          await client.query(
            `INSERT INTO feature_role_mapping 
             (feature_id, role_id, can_view, can_create, can_update, can_delete)
             VALUES ($1,$2,$3,$4,$5,$6)`,
            [f.feature_id, roleId, f?.permissions?.can_view || false, f?.permissions?.can_create || false, f?.permissions?.can_update || false, f?.permissions?.can_delete || false]
          );
        }
      }

      await client.query("COMMIT");
      return { id: roleId, role_name: payload.role_name, description: payload.description };
    } catch (err) {
      await client.query("ROLLBACK");
      console.error("Error creating role:", err);
      if (err.code === "23505") {
        return new Error(ERROR_CODE.DUPLICATE_RECOORD);
      }
      return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    } finally {
      client.release();
    }
  },
  fetchall: async () => {
  try {

    const { rows: roles } = await db.buildQuery(`
      SELECT 
        r.id,
        r.role_name,
        r.description,

        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'feature_id', f.id,
              'feature_name', f.feature_name,
              'can_view', frm.can_view,
              'can_create', frm.can_create,
              'can_update', frm.can_update,
              'can_delete', frm.can_delete
            )
          ) FILTER (WHERE f.id IS NOT NULL),
          '[]'
        ) AS features

      FROM roles r

      LEFT JOIN feature_role_mapping frm
        ON r.id = frm.role_id

      LEFT JOIN features f
        ON f.id = frm.feature_id

      WHERE r.role_name <> 'SuperAdmin'

      GROUP BY
        r.id,
        r.role_name,
        r.description

      ORDER BY r.id ASC
    `);

    return roles;

  } catch (err) {
    console.error("Error fetching roles:", err);
    return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
  }
},

    // FETCH ROLE BY ID
    fetchById: async (id) => {

        try {

            const result = await db.buildQuery(
                `
                SELECT *
                FROM roles
                WHERE id = $1
                `,
                [id]
            );

            if (result.rows.length === 0) {
                throw new Error("Role not found");
            }

            return {
                success: true,
                data: result.rows[0]
            };

        } catch (error) {

            throw error;
        }
    },

    // UPDATE ROLE
    update: async (id, payload) => {

        try {

            const { role_name, description } = payload;

            const result = await db.buildQuery(
                `
                UPDATE roles
                SET role_name = $1, description = $2
                WHERE id = $3
                RETURNING *
                `,
                [role_name, description, id]
            );

            if (result.rows.length === 0) {
                throw new Error("Role not found");
            }

            return {
                success: true,
                message: "Role updated successfully",
                data: result.rows[0]
            };

        } catch (error) {

            throw error;
        }
    },

    // DELETE ROLE
    delete: async (id) => {

        try {

            const result = await db.buildQuery(
                `
                DELETE FROM roles
                WHERE id = $1
                RETURNING *
                `,
                [id]
            );

            if (result.rows.length === 0) {
                throw new Error("Role not found");
            }

            return {
                success: true,
                message: "Role deleted successfully"
            };

        } catch (error) {

            // FOREIGN KEY ERROR
            if (error.code === "23503") {

                throw new Error(
                    "Cannot delete role because users are assigned to it"
                );
            }

            throw error;
        }
    }
};
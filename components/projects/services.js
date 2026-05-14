const db = require("../../db");

const { ERROR_CODE } = require("../../utility/constants");

const queryBuilder = require("../../utility/queryBuilder");

module.exports = {
  create: async (payload) => {
    try {
      const projectPayload = {
        name: payload.name,
        description: payload.description,
        start_date: payload.start_date,
        end_date: payload.end_date,
        status: payload.status,
        created_by: payload.created_by,
      };

      const queryObject = await queryBuilder.insert(projectPayload, "projects");

      const {
        rows: [project],
      } = await db.buildQuery(queryObject.query, queryObject.values);

      return {
        success: true,
        message: "Project created successfully",
        data: project,
      };
    } catch (err) {
      return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }
  },
   fetchAll: async () => {

        try {

            const { rows } =
                await db.buildQuery(
                    `
                    SELECT
                        p.*,
                        u.name AS created_by_name
                    FROM projects p
                    LEFT JOIN users u
                    ON u.id = p.created_by
                    ORDER BY p.id DESC
                    `
                );

            return rows;

        } catch (err) {

            return new Error(
                ERROR_CODE.INTERNAL_SERVER_ERROR
            );
        }
    },

    // FETCH PROJECT BY ID
    fetchById: async (Id) => {

        try {

            const { rows: [project] } =
                await db.buildQuery(
                    `
                    SELECT
                        p.*,
                        u.name AS created_by_name
                    FROM projects p
                    LEFT JOIN users u
                    ON u.id = p.created_by
                    WHERE p.id = $1
                    `,
                    { Id }
                );

            if (!project) {

                return new Error(
                    ERROR_CODE.NOT_FOUND
                );
            }

            return project;

        } catch (err) {

            return new Error(
                ERROR_CODE.INTERNAL_SERVER_ERROR
            );
        }
    },

    // UPDATE PROJECT
    update: async ( id,payload) => {

        try {

            const projectPayload = {
                name: payload.name,
                description: payload.description,
                start_date: payload.start_date,
                end_date: payload.end_date,
                status: payload.status,
            };
            if (payload.created_by != null) {
                projectPayload.created_by = payload.created_by;
            }

            const whereClause = { id };

            const queryObject =
                await queryBuilder.update(
                    projectPayload,
                    "projects",
                    whereClause
                );

            const { rowCount } =
                await db.buildQuery(
                    queryObject.query,
                    queryObject.values
                );

            if (rowCount === 0) {

                return new Error(
                    ERROR_CODE.NOT_FOUND
                );
            }

            return {
                success: true,
                message: "Project updated successfully",
                updatedCount: rowCount
            };

        } catch (err) {

            console.log(err);
            return new Error(
                ERROR_CODE.INTERNAL_SERVER_ERROR
            );
        }
    },

    // DELETE PROJECT
    delete: async (Id) => {

        try {

            const { rowCount } =
                await db.buildQuery(
                    `
                    DELETE FROM projects
                    WHERE id = $1
                    `,
                    { Id }
                );

            if (rowCount === 0) {

                return new Error(
                    ERROR_CODE.NOT_FOUND
                );
            }

            return {
                success: true,
                message: "Project deleted successfully",
                deletedCount: rowCount
            };

        } catch (err) {

            return new Error(
                ERROR_CODE.INTERNAL_SERVER_ERROR
            );
        }
    },

    assignMembers: async (projectId, user_ids) => {
        try {
            if (!Array.isArray(user_ids) || user_ids.length === 0) {
                return new Error(ERROR_CODE.BAD_REQUEST);
            }
            const numericProjectId = Number(projectId);
            for (const uid of user_ids) {
                const memberPayload = {
                    project_id: numericProjectId,
                    user_id: uid,
                };
                const queryObject = await queryBuilder.insert(
                    memberPayload,
                    "project_members"
                );
                try {
                    await db.buildQuery(queryObject.query, queryObject.values);
                } catch (err) {
                    if (err.code === "23505") {
                        continue;
                    }
                    throw err;
                }
            }
            return {
                success: true,
                message: "Members assigned successfully",
            };
        } catch (err) {
            console.log(err);
            return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    },

};


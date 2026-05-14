const db = require("../../db");
const { ERROR_CODE } = require("../../utility/constants");
const bcrypt = require("bcrypt");

module.exports = {
  
    create: async (payload) => {

  try {

    const {
      name,
      email,
      password,
      role_id,
     
    } = payload;

    // validation
    if (
      !name?.trim() ||
      !email?.trim() ||
      !password?.trim() ||
      role_id == null
    ) {
      throw new Error(
        ERROR_CODE.BAD_REQUEST
      );
    }

    // duplicate email check
    const duplicate =
      await db.buildQuery(
        `
        SELECT id
        FROM users
        WHERE email = $1
        `,
        [email]
      );

    if (duplicate.rows.length > 0) {

      throw new Error(
        ERROR_CODE.DUPLICATE_RECORD
      );
    }

    // hash password
    const hashedPassword =
      await bcrypt.hash(
        password,
        10
      );

    // insert user
    const insert =
      await db.buildQuery(
        `
        INSERT INTO users
        (name, email, password, role_id)

        VALUES ($1, $2, $3, $4)

        RETURNING
          id,
          name,
          email,
          role_id
        
        `,
        [
          name,
          email,
          hashedPassword,
          role_id,
          
        ]
      );

    return insert.rows[0];

  } catch (err) {

    console.log(
      "creating user error",
      err
    );

    throw err;
  }
},
  //   changePassword: async (
  //     userId,
  // //     oldPassword,
  // //     newPassword
  // // ) => {

  // //     try {

  // //         // GET USER
  // //         const result =
  // //             await db.buildQuery(
  // //                 `
  // //                 SELECT *
  //                 FROM users
  //                 WHERE id = $1
  //                 `,
  //                 [userId]
  //             );

  //         const user =
  //             result.rows[0];

  //         // USER NOT FOUND
  //         if (!user) {

  //             throw new Error(
  //                 "User not found"
  //             );
  //         }

  //         // CHECK OLD PASSWORD
  //         const isMatch =
  //             await bcrypt.compare(
  //                 oldPassword,
  //                 user.password
  //             );

  //         if (!isMatch) {

  //             throw new Error(
  //                 "Old password is incorrect"
  //             );
  //         }

  //         // HASH NEW PASSWORD
  //         const hashedPassword =
  //             await bcrypt.hash(
  //                 newPassword,
  //                 10
  //             );

  //         // UPDATE PASSWORD
  //         await db.buildQuery(
  //             `
  //             UPDATE users
  //             SET password = $1
  //             WHERE id = $2
  //             `,
  //             [
  //                 hashedPassword,
  //                 userId
  //             ]
  //         );

  //         return {

  //             success: true,

  //             message:
  //                 "Password changed successfully"
  //         };

  //     } catch (error) {

  //         throw error;
  //     }
  // },

  // =========================
  // LOGIN HELPER
  // =========================
  getUserByEmail: async (email) => {
    try {
      const { rows } = await db.buildQuery(
        `
                SELECT
                    u.id,
                    u.name,
                    u.email,
                    u.password,
                    u.role_id,
                    u.is_active,
                    r.role_name
                FROM users u
                LEFT JOIN roles r
                ON u.role_id = r.id
                WHERE u.email = $1
                `,
        [email],
      );

      return rows[0];
    } catch (err) {
      throw err;
    }
  },

  // =========================
  // FETCH ALL USERS
  // =========================
  fetchAll: async () => {
    try {
      const { rows } = await db.buildQuery(
        `SELECT 
          u.id,
          u.name,
          u.email,
          
          u.is_active,
          u.role_id,
          r.role_name
         FROM users u
         LEFT JOIN roles r ON r.id = u.role_id
         ORDER BY u.id ASC`,
      );

      return rows;
    } catch (err) {
      console.log("fetching data error", err);
      return [];
    }
  },
  // ================================================================
  //                   fetchbyid
  // ==================================================================
  fetchById: async (id) => {
    try {
      const { rows } = await db.buildQuery(
        `
      SELECT 
        u.id,
        u.name,
        u.email,
       
        u.is_active,
        u.created_at,
        u.role_id,
        r.role_name
      FROM users u
      LEFT JOIN roles r 
        ON r.id = u.role_id

      WHERE u.id = $1`,
        [id],
      );

      if (!rows.length) {
        throw new Error("User not found");
      }

      return rows[0];
    } catch (err) {
      console.log("Error in fetchById:", err);
      throw new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }
  },
  // =========================
  // UPDATE USER
  // =========================
 
  update: async (id, payload) => {

    try {

        const {
            name,
            email,
            role_id,
            is_active,
           
        } = payload;

        // CHECK DUPLICATE EMAIL
        const duplicate =
            await db.buildQuery(
                `
                SELECT id
                FROM users
                WHERE email = $1
                AND id <> $2
                `,
                [email, id]
            );

        if (duplicate.rows.length > 0) {

            throw new Error(
                "Email already exists"
            );
        }

        // UPDATE USER
        const result =
            await db.buildQuery(
                `
                UPDATE users
                SET
                    name = COALESCE($1, name),
                    email = COALESCE($2, email),
                    role_id = COALESCE($3, role_id),
                    is_active = COALESCE($4, is_active)
                    

                WHERE id = $5

                RETURNING
                    id,
                    name,
                    email,
                    role_id,
                    is_active
                  
                `,
                [
                    name,
                    email,
                    role_id,
                    is_active,
                    
                    id
                ]
            );

        // USER NOT FOUND
        if (!result.rows.length) {

            throw new Error(
                "User not found"
            );
        }

        return {

            success: true,

            message:
                "User updated successfully",

            data:
                result.rows[0]
        };

    } catch (err) {

        console.log(
            "Update user error:",
            err
        );

        throw err;
    }
},
 updateStatus: async (id, payload) => {

        const { is_active } = payload;

        const result = await db.buildQuery(
            `
            UPDATE users
            SET is_active = $1
            WHERE id = $2
            RETURNING *
            `,
            [
                is_active,
                id
            ]
        );

        if (result.rows.length === 0) {

            throw new Error("User not found");
        }

        return {
            message: "User status updated successfully",
            data: result.rows[0]
        };
    },
  // =========================
  // DELETE USER
  // =========================
  delete: async (id) => {
    try {
      const result = await db.buildQuery(`DELETE FROM users WHERE id = $1`, [
        id,
      ]);

      return { deleted: result.rowCount };
    } catch (err) {
      return new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
    }
  },
};

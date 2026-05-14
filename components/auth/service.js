const db = require("../../db");
const bcrypt = require("bcrypt");
const { ERROR_CODE } = require("../../utility/constants");
const userService = require("../users/services");
const jwt = require("jsonwebtoken");

class AuthService {

    // ✅ REGISTER USER (HASH PASSWORD)
    async registerUser(payload) {
        try {
            const { name, email, password ,role_id } = payload;
            // validation
            if (!name || !email || !password || !role_id) {
                throw new Error("Missing required fields");
            }
              // CHECK EMAIL EXISTS
    const existingUser = await db.buildQuery(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw new Error("Email already exists");
    }

            
            // 🔐 Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            

            const result = await db.buildQuery(`
                INSERT INTO users (name, email, password, role_id)
                VALUES ($1, $2, $3, $4)
                RETURNING id, name, email, role_id
            `, [
                name,
                email,
                hashedPassword,
                role_id
            ]);

           
               return {
                success: true,
                message: "User registered successfully",
                data: result.rows[0]
            };

            

        } catch (error) {
            console.error("Register user error:", error.message);
            throw new Error(ERROR_CODE.INTERNAL_SERVER_ERROR);
        }
    }

    // ✅ LOGIN USER (COMPARE HASH)
    async loginUser(req) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                throw new Error("Invalid credentials");
            }

            // 🔍 Get user
            const user = await userService.getUserByEmail(email);

            if (!user) {
                throw new Error("Invalid credentials");
            }

            if (!user.is_active) {
                throw new Error("User is inactive or not allowed to perform this operation");
            }

            // 🔐 Compare hashed password
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                throw new Error("Invalid credentials");
            }
            
            // 🎟️ Generate JWT
            const token = jwt.sign(
                {
                    userid: user.id,
                    role_id: user.role_id,
                    email: user.email
                },
                process.env.JWT_SECRET || "secretkey",
                { expiresIn: "24h" }
            );

            return {
                success: true,
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role_id: user.role_id,
                    is_active: user.is_active,
                    role_name: user.role_name,
                }
            };

        } catch (error) {

            console.log(
                "Login error:",
                error.message
            );

            throw error;
        }
    }
}

module.exports = new AuthService();
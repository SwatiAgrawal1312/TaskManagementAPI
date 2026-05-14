const router = require("express").Router();
const AuthService = require("./service");
const apiResponse = require("../../utility/apiResponse");

router.post("/register", async (req, res) => {
    try {
        const response = await AuthService.registerUser(req.body);
        apiResponse.send(response, res);
    } catch (error) {
        console.error("Registration error:", error);
        apiResponse.send(new Error("500"), res);
    }
});

router.post("/login", async (req, res) => {
    try {
        let type=req.header["application-type"];
        const response = await AuthService.loginUser(req);
        apiResponse.send(response, res);
    } catch (error) {
        console.error("Login error:", error);
        apiResponse.send(new Error('403'), res);
    }
});

module.exports = router;

const router = require("express").Router();

const controller = require("./controllers");
const authMiddleware = require("../../utility/authMiddleware");

router.use(authMiddleware);

// create comment
router.post("/", controller.create);

// list comments (optional ?task_id=)
router.get("/", controller.fetchall);

router.get("/:id", controller.fetchById);

router.put("/update/:id", controller.update);

// delete comment
router.delete("/:id", controller.delete);

module.exports = router;
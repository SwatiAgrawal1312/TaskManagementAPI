const router = require("express").Router();
const controller = require("./controllers");
const authMiddleware = require("../../utility/authMiddleware");

router.use(authMiddleware);

// create task
router.post("/", controller.create);

// get all tasks
router.get("/", controller.fetchAll);

// get task by id
router.get("/:id", controller.fetchById);

// update task
router.put("/update/:id", controller.update);

// delete task
router.delete("/:id", controller.delete);

module.exports = router;
const router = require("express").Router();

const controller = require("./controllers");
const authMiddleware = require("../../utility/authMiddleware");

router.use(authMiddleware);

// create project member
router.post("/", controller.create);

// get all projects
router.get("/", controller.fetchall);

// get single project
router.get("/:id", controller.fetchById);

// update project
router.put("/update/:id", controller.update);

// delete project
router.delete("/:id", controller.delete);




module.exports = router;
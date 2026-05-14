const router = require("express").Router();

const controller = require("./controllers");
const authMiddleware = require("../../utility/authMiddleware");

router.use(authMiddleware);

// create project
router.post("/", controller.create);

// get all projects
router.get("/", controller.fetchall);

// assign project members (before /:id routes)
router.post("/assign-members/:id", controller.assignMembers);

// get single project
router.get("/:id", controller.fetchById);

// update project
router.put("/update/:id", controller.update);

// delete project
router.delete("/:id", controller.delete);

module.exports = router;
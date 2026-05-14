module.exports = (io) => {
  const router = require("express").Router();
  
  // const usertype = require("../components/usertype/routes");
  // router.use("/usertypes", usertype);

  const auth = require("../components/auth/routes");
  router.use("/auth", auth);

  const roles = require("../components/roles/routes");
  router.use("/roles", roles);

  const users = require("../components/users/routes");
  router.use("/users", users);
  
  const project = require("../components/projects/routes");
  router.use("/projects", project);
  
  const projectMembers = require("../components/project_members/routes");
  router.use("/project-members", projectMembers);

  const task=require("../components/tasks/routes");
  router.use("/tasks",task);


  const comments=require("../components/comments/routes");
  router.use("/comments",comments);

  const feature=require("../components/features/routes");
  router.use("/features",feature);

  const featurerolemapping = require("../components/featuresrolemapper/routes");
  router.use("/featurerolemappers", featurerolemapping); 
  
  // const userrolemapper = require("../components/userrolemapper/routes");
  // router.use("/userrolemapper", userrolemapper);

  

  

  // const incomeCategories= require("../components/income-categories/routes");
  // router.use("/income-categories", incomeCategories);

  // const expenseCategories= require("../components/expense_categories/routes");
  // router.use("/expense-categories", expenseCategories);

  // const clients= require("../components/clients/routes");
  // router.use("/clients", clients);

  // const vendors= require("../components/vendors/routes");
  // router.use("/vendors", vendors);

  // const incomes= require("../components/incomes/routes");
  // router.use("/incomes", incomes);

  // const expenses= require("../components/expenses/routes");
  // router.use("/expenses", expenses);
  
  // const salaryexpenses= require("../components/salary_expenses/routes");
  // router.use("/salary-expenses", salaryexpenses);

  // const employe=require("../components/employees/routes");
  // router.use("/employees",employe)

  // const uploadfile = require("../components/fileupload/routes");
  // router.use("/uploadfile", uploadfile);

  // const analytics = require("../components/dashboard/routes");
  // router.use("/analytics", analytics);

  // const reports= require("../components/reports/routes");
  // router.use("/reports", reports);

  // const GST= require("../components/GST/routes");
  // router.use("/Govttax", GST);

  // const accounts= require("../components/accounts/routes");
  // router.use("/accounts", accounts);

  // const department= require("../components/departments/routes");
  // router.use("/departments", department);

  // const attendance=require("../components/attendance/routes");
  // router.use("/attendance", attendance);
  
  // const ledger= require("../components/ledger/routes");
  // router.use("/ledger", ledger);

  
  
//   const fcmtokens = require("../components/fcmtokens/routes");
//   router.use("/fcmtokens", fcmtokens);

//   const pushnotifications = require("../components/firebase/routes");
//   router.use("/pushnotifications", pushnotifications);

//   const notifications = require("../components/notifications/routes")(io);
//   router.use("/notifications", notifications);

  module.exports = router;
  return router;
};

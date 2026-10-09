const express = require("express");
const all_grade_routes = require("./Grade.routes");
const all_grade_router = express.Router();

all_grade_router.use("/", all_grade_routes);

module.exports = all_grade_router;

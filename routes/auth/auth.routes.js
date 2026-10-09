const express = require("express");
const auth_controller = require("../../controllers/auth/auth.controller");
const auth_routes = express.Router();
//login
auth_routes.post("/login", auth_controller.login);
auth_routes.put("/password-change", auth_controller.changePassword);

module.exports = auth_routes;

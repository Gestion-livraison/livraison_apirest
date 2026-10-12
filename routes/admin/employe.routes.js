const express = require("express")
const employe_controller = require("../../controllers/admin/employe.controller")
const employe_routes = express.Router()

employe_routes.get("/", employe_controller.findAllEmployes)
employe_routes.post("/create", employe_controller.createEmploye)
employe_routes.put("/update/:ID_EMPLOYE", employe_controller.updateEmployes)
employe_routes.post("/delete", employe_controller.deleteitems)

module.exports = employe_routes

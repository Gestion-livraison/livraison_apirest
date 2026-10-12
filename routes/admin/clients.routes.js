const express = require("express")
const clients_controller = require("../../controllers/admin/clients.controller")
const clients_routes = express.Router()

clients_routes.get("/", clients_controller.findAllclients)
clients_routes.post("/create", clients_controller.createClients)
clients_routes.put("/update/:ID_CLIENT", clients_controller.updateClients)
clients_routes.post("/delete", clients_controller.deleteitems)

module.exports = clients_routes

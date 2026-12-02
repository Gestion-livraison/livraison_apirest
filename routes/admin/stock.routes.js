const express = require("express")
const stock_controller = require("../../controllers/admin/stock.controller")
const stock_routes = express.Router()

stock_routes.get("/", stock_controller.findAllstock)
stock_routes.post("/create", stock_controller.createstock)
stock_routes.put("/update/:id", stock_controller.updatestock)
stock_routes.delete("/delete", stock_controller.deleteItems)

module.exports = stock_routes

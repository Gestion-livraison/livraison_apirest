const express = require("express")
const stock_controller = require("../../controllers/admin/stock.controller")
const stock_routes = express.Router()

stock_routes.get("/", stock_controller.findAllstock)
stock_routes.post("/create", stock_controller.createstock)


module.exports = stock_routes

const express = require("express")
const sidebar_routes = require("./sidebar.routes")
const sidebar_router = express.Router()

sidebar_router.use("/", sidebar_routes)

module.exports = sidebar_router
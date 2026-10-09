const express = require("express")
const all_users_routes = require("./utilisateur.routes")
const all_users_router = express.Router()

all_users_router.use("/", all_users_routes)

module.exports = all_users_router
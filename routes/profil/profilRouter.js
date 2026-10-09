const express = require("express")
const all_profil_routes = require("./profil.routes")
const all_profil_router = express.Router()

all_profil_router.use("/", all_profil_routes)

module.exports = all_profil_router

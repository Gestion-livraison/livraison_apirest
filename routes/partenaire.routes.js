const express = require("express")
const partenaire_routes = express.Router("")
const partenaire_controller = require("../controllers/admin/partenaire.controller")

partenaire_routes.post("/create", partenaire_controller.createPartenaire)
partenaire_routes.get("/findAll", partenaire_controller.findAllPartenaire)
partenaire_routes.get("/getOne/:ID_PARTENAIRE", partenaire_controller.findOnePartenaire)
partenaire_routes.put("/update/:ID_PARTENAIRE", partenaire_controller.updatePartenaire)
partenaire_routes.post("/delete", partenaire_controller.deletePartenaire)

module.exports = partenaire_routes

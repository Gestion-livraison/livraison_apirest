const express = require("express")
const Versement_routes = express.Router("")
const Versements_controller = require("../../controllers/rapport/Versements.controller")



Versement_routes.get("/getVersements",Versements_controller.getVersements)
Versement_routes.get("/getitineraire",Versements_controller.getitineraire)
Versement_routes.get("/getAmande",Versements_controller.getAmande)
Versement_routes.get("/SommeAmande",Versements_controller.SommeAmande)



   
module.exports = Versement_routes
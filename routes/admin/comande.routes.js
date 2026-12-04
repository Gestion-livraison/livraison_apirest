const express = require("express")
const commande_controller = require("../../controllers/admin/commande.controller")
const commande_routes = express.Router()

commande_routes.get("/", commande_controller.findAllcommandes)
commande_routes.get("/livreur", commande_controller.mesLivraisons) // doit rester AVANT "/:ID_COMMANDE"
commande_routes.post("/create", commande_controller.createcommande)
commande_routes.put("/update/:ID_COMMANDE", commande_controller.updatecommande)
commande_routes.post("/delete", commande_controller.deleteitems)
commande_routes.get("/:ID_COMMANDE", commande_controller.findOne)
commande_routes.post("/affectation", commande_controller.affectationCommande)
commande_routes.put("/status/:ID_COMMANDE", commande_controller.updatecommandeStatus)

module.exports = commande_routes

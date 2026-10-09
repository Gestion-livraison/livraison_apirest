const express = require("express")
const profil_controller = require("../../controllers/admin/profil.controller")
const profil_routes = express.Router()

/**
 * Une route qui permet de creer une nouvelle profil
 *@method POST
 * @author Eraste <eraste@mediabox.bi>
 * @url /profil/create
 */

profil_routes.post("/create", profil_controller.createProfil)

/**
 * Une route qui permet de lister tous les Profil
 *@method GET
 * @author Eraste <eraste@mediabox.bi>
 * @url /profil/all/
 */

profil_routes.get("/all", profil_controller.findAllElements)

/**
 * Une route qui permet de supprimer une profil a partir de son ID
 *@method POST
 * @url /profil/delete/
 */

profil_routes.post("/delete", profil_controller.deleteItems)

/**
 * Une route qui permet de recuperer une profil via son ID
 *@method GET BY ID
 * @url /profil/get/
 */

profil_routes.get("/get/:ID_PROFIL", profil_controller.findOneElement)

/**
 * Une route qui permet de mettre à jour une Profil via son ID
 *@method PUT
 * @url /profil/update/
 */

profil_routes.put("/update/:ID_PROFIL", profil_controller.updateProfil)

profil_routes.put("/change-statut/:ID_PROFIL", profil_controller.desactiveActiveProfil)

// desactiveActiveProfil

module.exports = profil_routes

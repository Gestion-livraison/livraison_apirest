const express = require("express");
const profile_controller = require("../../../controllers/administration/profils/Profil.controller");
const profile_routes = express.Router();

/**
 * Une route qui permet de creer un profil
 *@method POST
 * @url /profil/create/
 */
profile_routes.post("/create", profile_controller.createProfil);

/**
 * Une route qui permet de lister tous les profils
 *@method GET
 * @url /profil/all/
 */
profile_routes.get("/all", profile_controller.findAll);

/**
 * Une route qui permet de supprimer un profil
 *@method POST
 * @url /profil/delete/
 */
profile_routes.post("/delete", profile_controller.deleteItems);

/**
 * Une route qui permet de recuperer un profil via son id
 *@method GET
 * @url /profil/get/
 */
profile_routes.get("/get/:PROFIL_ID", profile_controller.findOneProfil);

/**
 * Une route qui permet de mettre à jour via son id
 *@method PUT
 * @url /profil/update/
 */
profile_routes.put("/update/:PROFIL_ID", profile_controller.updateProfil);

module.exports = profile_routes;

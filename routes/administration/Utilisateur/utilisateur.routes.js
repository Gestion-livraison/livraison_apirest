const express = require("express");
const utilisateur_controller = require("../../../controllers/administration/utilitisateurs/Utilisateur.controller");
const utilisateur_routes = express.Router();

/**
 * Une route qui permet de creer un utilisateur
 *@method POST
 * @url /user/create/
 */
utilisateur_routes.post("/create", utilisateur_controller.createUtilisateur);

/**
 * Une route qui permet de lister tous les utilisateurs
 *@method GET
 * @url /user/all/
 */
utilisateur_routes.get("/all", utilisateur_controller.findAll);

/**
 * Une route qui permet de supprimer un utilisateur
 *@method POST
 * @url /user/delete/
 */
utilisateur_routes.post("/delete", utilisateur_controller.deleteItems);

/**
 * Une route qui permet de recuperer un utilisateur via son id
 *@method GET
 * @url /user/get/
 */
 utilisateur_routes.get("/get/:ID_UTILISATEUR", utilisateur_controller.findOneUtilisateur);
 
 /**
  * Une route qui permet de mettre à jour un utilisateur via son id
 *@method PUT
 * @url /user/update/
 */
utilisateur_routes.put("/update/:ID_UTILISATEUR", utilisateur_controller.updateUtilisateur);

/**
 * Une route qui permet de mettre à jour un utilisateur via son id
*@method PUT
* @url /user/update_status/
*/
utilisateur_routes.put("/update_status/:ID_UTILISATEUR", utilisateur_controller.ChangeStatutPayment);
/**
 * Une route qui permet de trouver tous les users via son id profil
*@method PUT
* @url /user/update_status/
*/
utilisateur_routes.get("/byprofil/:PROFIL_ID", utilisateur_controller.findAllUtilisateurByTheirProfile);

utilisateur_routes.put("/update_pwd/:ID_UTILISATEUR", utilisateur_controller.resetPassword);

/**
 * Une route qui permet de mettre à jour le profil d'un utilisateur via son id
 *@method PUT
 * @url /user/updateProfil/
 */
utilisateur_routes.put("/updateProfil/:ID_UTILISATEUR", utilisateur_controller.updateProfilUser);

/**
 * Une route qui permet de recuperer les donnees d'un utilisateur Connecte
 *@method GET
 * @url /user/getinfo/
 */

utilisateur_routes.get("/getinfo", utilisateur_controller.findUserConnect);

module.exports = utilisateur_routes;

const express = require("express");
const grade_controller = require("../../../controllers/administration/gradePnd/GradePnb.controller");
const grade_routes = express.Router();

/**
 * Une route qui permet de creer un grade
 *@method POST
 * @url /grade/create/
 */
grade_routes.post("/create", grade_controller.createGradePnb);

/**
 * Une route qui permet de lister tous les grade
 *@method GET
 * @url /grade/all/
 */
grade_routes.get("/all", grade_controller.findAllGradePnb);

/**
 * Une route qui permet de supprimer un grade
 *@method POST
 * @url /grade/delete/
 */
grade_routes.post("/delete", grade_controller.deleteGradePnb);

/**
 * Une route qui permet de recuperer un grade via son id
 *@method GET
 * @url /grade/get/
 */
grade_routes.get("/get/:ID_GRADE", grade_controller.findOneGradePnb);

/**
 * Une route qui permet de mettre à jour un grade via son id
 *@method PUT
 * @url /grade/update/
 */
grade_routes.put("/update/:ID_GRADE", grade_controller.updateGradePnb);

module.exports = grade_routes;

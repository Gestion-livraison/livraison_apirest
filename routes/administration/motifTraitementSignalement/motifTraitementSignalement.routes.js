const express = require("express");
const motifTraitementSignalement_controller = require("../../../controllers/administration/motifTraitementSignalement/motif_traitement_s.controller");
const motifTraitementSignalement_routes = express.Router();

/**
 * Une route qui permet de creer un motifTraitementSignalement
 *@method POST
 * @url /avis_signalemt/create/
 */
motifTraitementSignalement_routes.post("/create", motifTraitementSignalement_controller.createSignalemtAvisT);

/**
 * Une route qui permet de lister tous les avis_signalemt
 *@method GET
 * @url /avis_signalemt/findall/
 */
motifTraitementSignalement_routes.get("/findall", motifTraitementSignalement_controller.findAllAvisSignalemtTraitemt);

/**
 * Une route qui permet de supprimer un avis_signalemt
 *@method POST
 * @url /avis_signalemt/delete/
 */
motifTraitementSignalement_routes.post("/delete", motifTraitementSignalement_controller.deleteAvisTrtmtS);

/**
 * Une route qui permet de recuperer un avis_signalemt via son id
 *@method GET
 * @url /avis_signalemt/getone/
 */
motifTraitementSignalement_routes.get("/getone/:ID_AVIS_SIGNALEMENT", motifTraitementSignalement_controller.findOneAvisTraitementS);

/**
 * Une route qui permet de mettre à jour un grade via son id
 *@method PUT
 * @url /avis_signalemt/update/
 */
motifTraitementSignalement_routes.put("/update/:ID_AVIS_SIGNALEMENT", motifTraitementSignalement_controller.updateAvisTraitementS);

module.exports = motifTraitementSignalement_routes;

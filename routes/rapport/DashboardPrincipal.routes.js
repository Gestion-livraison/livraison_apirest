const express = require("express")
const DashboardPrincipal_routes = express.Router("")
const DashboardPrincipal = require("../../controllers/rapport/DashboardPrincipal.controller")



DashboardPrincipal_routes.get("/getRetraitParMois",DashboardPrincipal.getRetraitParMois)
DashboardPrincipal_routes.get("/getEntreeParMois",DashboardPrincipal.getEntreeParMois)
DashboardPrincipal_routes.get("/getDetailEntreeParMois",DashboardPrincipal.getDetailEntreeParMois)
DashboardPrincipal_routes.get("/getDetailRetraitParMois",DashboardPrincipal.getDetailRetraitParMois)
DashboardPrincipal_routes.get("/getDepenseCaisse",DashboardPrincipal.getDepenseCaisse)
DashboardPrincipal_routes.get("/getDetailCaisseDepense",DashboardPrincipal.detail_caisse_depense)
DashboardPrincipal_routes.get("/getDetailDepenseCaisses",DashboardPrincipal.getDetailDepenseCaisses)
DashboardPrincipal_routes.get("/getMontantParEmploye",DashboardPrincipal.getMontantParEmploye)
DashboardPrincipal_routes.get("/detail_employe",DashboardPrincipal.getDetailMontantParEmploye)
DashboardPrincipal_routes.get("/getVoituresParEtat",DashboardPrincipal.getVoituresParEtat)
DashboardPrincipal_routes.get("/voiture_stats",DashboardPrincipal.getVoitureStats)
DashboardPrincipal_routes.get("/montant_caisse",DashboardPrincipal.getMontantCaisseActuel)
DashboardPrincipal_routes.get("/depenses_total",DashboardPrincipal.getDepenseTotale)
DashboardPrincipal_routes.get("/versement_total",DashboardPrincipal.getTotalVersementEtAmande)
DashboardPrincipal_routes.get("/detail_voiture",DashboardPrincipal.getdetailVoituresParEtat)








//    router.get('/versements/par-employe', getMontantParEmploye);

module.exports = DashboardPrincipal_routes
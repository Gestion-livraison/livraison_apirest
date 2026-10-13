const express = require('express')
const vehicule_controller = require('../../controllers/admin/vehicule_etat.controller')
const vehiculesEtat_routes= express.Router()
vehiculesEtat_routes.get('/', vehicule_controller.findAll)
vehiculesEtat_routes.put('/update/:ID_ETAT', vehicule_controller.updateEtatvehicule)
vehiculesEtat_routes.post('/create', vehicule_controller.createEtatvehicule)
vehiculesEtat_routes.post('/delete', vehicule_controller.deleteItems)
module.exports = vehiculesEtat_routes
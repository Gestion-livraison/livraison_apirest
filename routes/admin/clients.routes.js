const express = require("express")
const clients_controller = require("../../controllers/admin/clients.controller")
const clients_routes = express.Router()

clients_routes.get("/", clients_controller.findAllclients)
clients_routes.post("/create", clients_controller.createClients)
clients_routes.put("/update/:ID_CLIENT", clients_controller.updateClients)
clients_routes.post("/delete", clients_controller.deleteitems)

module.exports = clients_routes



/**
 * @openapi
 * /admin/client/:
 *   get:
 *     tags:
 *       - Clients
 *     summary: Lister les clients
 *     description: Retourne la liste des clients avec recherche et tri.
 *     parameters:
 *       - in: query
 *         name: first
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Nombre d'enregistrements à ignorer
 *       - in: query
 *         name: sortField
 *         schema:
 *           type: string
 *           enum: [NOM, PRENOM, EMAIL, TELEPHONE, ADRRESSE]
 *         description: Colonne utilisée pour le tri
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: integer
 *           enum: [1, -1]
 *         description: "1 pour croissant, -1 pour décroissant"
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Recherche sur le nom du client
 *     responses:
 *       '200':
 *         description: Liste des clients récupérée avec succès
 *       '500':
 *         description: Erreur interne du serveur
 */
clients_routes.get("/", clients_controller.findAllclients);

/**
 * @openapi
 * /admin/client/create:
 *   post:
 *     tags:
 *       - Clients
 *     summary: Créer un client
 *     description: Crée un client et associe un compte utilisateur.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - NOM
 *               - PRENOM
 *               - EMAIL
 *               - TELEPHONE
 *               - ADRRESSE
 *             properties:
 *               ID_TYPE_CLIENT:
 *                 type: integer
 *                 example: 1
 *               NOM:
 *                 type: string
 *                 example: Nkurunziza
 *               PRENOM:
 *                 type: string
 *                 example: Prince
 *               EMAIL:
 *                 type: string
 *                 format: email
 *                 example: prince@example.com
 *               TELEPHONE:
 *                 type: string
 *                 example: "79000000"
 *               ADRRESSE:
 *                 type: string
 *                 example: Bujumbura
 *     responses:
 *       '201':
 *         description: Client créé avec succès
 *       '422':
 *         description: Problème de validation des données
 *       '500':
 *         description: Erreur interne du serveur
 */
clients_routes.post("/create", clients_controller.createClients);

/**
 * @openapi
 * /admin/client/update/{ID_CLIENT}:
 *   put:
 *     tags:
 *       - Clients
 *     summary: Modifier un client
 *     parameters:
 *       - in: path
 *         name: ID_CLIENT
 *         required: true
 *         schema:
 *           type: integer
 *         description: Identifiant du client
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - NOM
 *               - PRENOM
 *               - EMAIL
 *               - TELEPHONE
 *               - ADRRESSE
 *             properties:
 *               NOM:
 *                 type: string
 *                 example: Nkurunziza
 *               PRENOM:
 *                 type: string
 *                 example: Prince
 *               EMAIL:
 *                 type: string
 *                 format: email
 *                 example: prince@example.com
 *               TELEPHONE:
 *                 type: string
 *                 example: "79000000"
 *               ADRRESSE:
 *                 type: string
 *                 example: Bujumbura
 *     responses:
 *       '200':
 *         description: Client mis à jour avec succès
 *       '404':
 *         description: Client non trouvé
 *       '422':
 *         description: Problème de validation
 *       '500':
 *         description: Erreur interne du serveur
 */
clients_routes.put("/update/:ID_CLIENT", clients_controller.updateClients);

/**
 * @openapi
 * /admin/client/delete:
 *   post:
 *     tags:
 *       - Clients
 *     summary: Supprimer un ou plusieurs clients
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ids
 *             properties:
 *               ids:
 *                 type: string
 *                 example: "[1,2,3]"
 *                 description: Liste des identifiants au format JSON sérialisé
 *     responses:
 *       '200':
 *         description: Client(s) supprimé(s) avec succès
 *       '500':
 *         description: Erreur interne du serveur
 */
clients_routes.post("/delete", clients_controller.deleteitems);

module.exports = clients_routes;

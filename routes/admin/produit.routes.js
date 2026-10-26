const express = require("express")
const produit_controller = require("../../controllers/admin/produits.controller")
const produits_routes = express.Router()

produits_routes.get("/", produit_controller.findAllproduits)
produits_routes.post("/create", produit_controller.createproduits)
produits_routes.put("/update/:ID_PRODUITS", produit_controller.updateproduits)
produits_routes.post("/delete", produit_controller.deleteitems)

module.exports = produits_routes



/**
 * @openapi
 * /admin/produit/:
 *   get:
 *     tags:
 *       - Produits
 *     summary: Récupérer la liste des produits
 *     parameters:
 *       - in: query
 *         name: first
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Position de départ pour la pagination
 *       - in: query
 *         name: sortField
 *         schema:
 *           type: string
 *           enum: [DESCRIPTION, PRIX_UNITAIRE]
 *         description: Colonne de tri
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: integer
 *           enum: [1, -1]
 *         description: 1 pour croissant, -1 pour décroissant
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Recherche par description
 *     responses:
 *       '200':
 *         description: Liste des produits récupérée
 */
produits_routes.get("/", produit_controller.findAllproduits)

/**
 * @openapi
 * /admin/produit/create:
 *   post:
 *     tags:
 *       - Produits
 *     summary: Créer un produit
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ID_TYPE_PRODUITS
 *               - DESCRIPTION
 *               - PRIX_UNITAIRE
 *             properties:
 *               ID_TYPE_PRODUITS:
 *                 type: integer
 *                 example: 1
 *               DESCRIPTION:
 *                 type: string
 *                 example: Riz
 *               PRIX_UNITAIRE:
 *                 type: number
 *                 example: 2500
 *     responses:
 *       '201':
 *         description: Produit créé
 *       '422':
 *         description: Erreur de validation
 */
produits_routes.post("/create", produit_controller.createproduits)

/**
 * @openapi
 * /admin/produit/update/{ID_PRODUITS}:
 *   put:
 *     tags:
 *       - Produits
 *     summary: Modifier un produit
 *     parameters:
 *       - in: path
 *         name: ID_PRODUITS
 *         required: true
 *         schema:
 *           type: integer
 *         description: Identifiant du produit
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               ID_TYPE_PRODUITS:
 *                 type: integer
 *                 example: 1
 *               DESCRIPTION:
 *                 type: string
 *                 example: Riz local
 *               PRIX_UNITAIRE:
 *                 type: number
 *                 example: 3000
 *     responses:
 *       '200':
 *         description: Produit modifié
 *       '404':
 *         description: Produit introuvable
 */
produits_routes.put("/update/:ID_PRODUITS", produit_controller.updateproduits)

/**
 * @openapi
 * /admin/produit/delete:
 *   post:
 *     tags:
 *       - Produits
 *     summary: Supprimer plusieurs produits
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
 *                 description: Tableau JSON d'identifiants encodé en chaîne
 *     responses:
 *       '200':
 *         description: Produits supprimés
 */
produits_routes.post("/delete", produit_controller.deleteitems)

module.exports = produits_routes

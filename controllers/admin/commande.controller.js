const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const produits = require("../../models/admin/Produits")
const clients = require("../../models/admin/Clients")
const stocks = require("../../models/admin/Stock")
const commande = require("../../models/admin/Commande")
const Commande_affectation = require("../../models/admin/Commande_affectation")
/**
 * Créer un nouveau commande
 */
const createcommande = async (req, res) => {
    try {
        const { ID_CLIENT, ID_PRODUIT, QUANTITE_COMMANDER, PRIX_TOTALE } = req.body

        const validation = new Validation(req.body, {
            ID_CLIENT: { required: true },
            ID_PRODUIT: { required: true },
            QUANTITE_COMMANDER: { required: true },
            PRIX_TOTALE: { required: true },
        })
        await validation.run()
        if (!(await validation.isValidate())) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Problème de validation des données",
                result: await validation.getErrors(),
            })
        }

        const result = await commande.create({
            ID_CLIENT,
            ID_PRODUIT,
            QUANTITE_COMMANDER,
            PRIX_TOTALE,
            STATUT: 1,
        })

        await stocks.update(
            {
                QUANTITE: sequelize.literal(`QUANTITE - ${QUANTITE_COMMANDER}`)
            },
            { where: { ID_PRODUIT: ID_PRODUIT } }
        )

        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Commande créée avec succès.",
            result,
        })
    } catch (error) {
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: error.message || "Erreur interne du serveur",
        })
    }
}

/**
 * Lister tous les  commandes (avec pagination, tri, recherche)
 */
const findAllcommandes = async (req, res) => {
    try {
        const { first = 0, sortField, sortOrder, search } = req.query
        const defaultSortDirection = "DESC"

        // Définir les colonnes de tri possibles
        const sortableColumns = {
            ID_CLIENT: "ID_CLIENT",
            ID_PRODUIT: "ID_PRODUIT",
            QUANTITE_COMMANDER: "QUANTITE_COMMANDER",
            PRIX_TOTALE: "PRIX_TOTALE",
        }

        let orderColumn = sortableColumns[sortField] || "ID_PRODUIT"
        let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

        // Recherche globale
        let whereCondition = {}
        if (search && search.trim()) {
            whereCondition = {
                [Op.or]: [{ DESCRIPTION: { [Op.substring]: search } }],
            }
        }

        const result = await commande.findAndCountAll({
            offset: parseInt(first),
            order: [[orderColumn, orderDirection]],
            include: [
                {
                    model: clients,
                    as: "client",
                },
                {
                    model: produits,
                    as: "produit",
                },
            ],
            where: whereCondition,
        })

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des commandes récupérée avec succès",
            result: {
                data: result.rows,
                totalRecords: result.count,
            },
        })
    } catch (error) {
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: error.message || "Erreur interne du serveur",
        })
    }
}

/**
 * Supprimer une ou plusieurs commandes (par ID)
 */
const deleteitems = async (req, res) => {
    try {
        const { ids } = req.body
        const itemsIds = JSON.parse(ids)
        await commande.destroy({
            where: { ID_COMMANDE: { [Op.in]: itemsIds } },
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Commande(s) supprimée(s) avec succès",
        })
    } catch (error) {
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: error.message || "Erreur interne du serveur",
        })
    }
}

/**
 * Trouver une commande par son ID
 */
const findOne = async (req, res) => {
    try {
        const { ID_COMMANDE } = req.params
        const publication = await commande.findByPk(ID_COMMANDE)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Commande non trouvée",
            })
        }
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Commande trouvée avec succès",
            result: publication,
        })
    } catch (error) {
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: error.message || "Erreur interne du serveur",
        })
    }
}

/**
 * Mettre à jour une commande
 */
const updatecommande = async (req, res) => {
    try {
        const { ID_COMMANDE } = req.params

        const { ID_CLIENT, ID_PRODUIT, QUANTITE_COMMANDER, PRIX_TOTALE } = req.body

        const publication = await commande.findByPk(ID_COMMANDE)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Commande non trouvée",
            })
        }

        // Validation optionnelle
        const validation = new Validation(req.body, {
            DESCRIPTION: { required: false },
        })
        await validation.run()
        if (!(await validation.isValidate())) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Problème de validation",
                result: await validation.getErrors(),
            })
        }

        await commande.update(
            {
                ID_CLIENT: ID_CLIENT || publication.ID_CLIENT,
                ID_PRODUIT: ID_PRODUIT || publication.ID_PRODUIT,
                QUANTITE_COMMANDER: QUANTITE_COMMANDER || publication.QUANTITE_COMMANDER,
                PRIX_TOTALE: PRIX_TOTALE || publication.PRIX_TOTALE,
            },
            { ID_COMMANDE: ID_COMMANDE },
        )

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Commande mise à jour avec succès",
            result: publication,
        })
    } catch (error) {
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: error.message || "Erreur interne du serveur",
        })
    }
}


const affectationCommande = async (req, res) => {
    try {
        const { ID_COMMANDE, ID_EMPLOYE } = req.body
        const affectation = await Commande_affectation.create({ ID_COMMANDE, ID_EMPLOYE })

        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Affectation de commande créée avec succès",
            result: affectation,
        })
    } catch (error) {
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: error.message || "Erreur interne du serveur",
        })
    }
}

module.exports = {
    createcommande,
    findAllcommandes,
    deleteitems,
    findOne,
    updatecommande,
    affectationCommande,
}

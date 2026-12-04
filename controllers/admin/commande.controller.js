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
const employes = require("../../models/admin/Employe")
const sequelize = require("../../utils/sequerize")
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

        const qte = parseInt(QUANTITE_COMMANDER, 10)
        if (!Number.isInteger(qte) || qte <= 0) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Quantité invalide",
            })
        }

        const t = await sequelize.transaction()
        try {
            const result = await commande.create(
                {
                    ID_CLIENT,
                    ID_PRODUIT,
                    QUANTITE_COMMANDER: qte,
                    PRIX_TOTALE,
                    ID_STATUT: 1, // 1 = en attente
                },
                { transaction: t },
            )

       await stocks.decrement("QUANTITE", {
    by: qte,
    where: { ID_PRODUIT },
    transaction: t,
         })

            await t.commit()
            return res.status(RESPONSE_CODES.CREATED).json({
                statusCode: RESPONSE_CODES.CREATED,
                httpStatus: RESPONSE_STATUS.CREATED,
                message: "Commande créée avec succès.",
                result,
            })
        } catch (e) {
            await t.rollback()
            throw e
        }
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

        // Seule une commande « en attente » (statut 1, ou vide) est modifiable
        const statut = Number(publication.ID_STATUT ?? 1)
        if (statut !== 1) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Seule une commande en attente peut être modifiée",
            })
        }

        const qte = QUANTITE_COMMANDER
            ? parseInt(QUANTITE_COMMANDER, 10)
            : publication.QUANTITE_COMMANDER
        if (!Number.isInteger(qte) || qte <= 0) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Quantité invalide",
            })
        }

        const delta = qte - publication.QUANTITE_COMMANDER // positif = plus de stock utilisé
        const t = await sequelize.transaction()
        try {
            await commande.update(
                {
                    ID_CLIENT: ID_CLIENT || publication.ID_CLIENT,
                    ID_PRODUIT: ID_PRODUIT || publication.ID_PRODUIT,
                    QUANTITE_COMMANDER: qte,
                    PRIX_TOTALE: PRIX_TOTALE || publication.PRIX_TOTALE,
                },
                { where: { ID_COMMANDE }, transaction: t },
            )
            if (delta !== 0) {
               await stocks.decrement("QUANTITE", {
    by: delta,
    where: { ID_PRODUIT: publication.ID_PRODUIT },
    transaction: t,
})
            }
            await t.commit()
        } catch (e) {
            await t.rollback()
            throw e
        }

        const result = await commande.findByPk(ID_COMMANDE)
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Commande mise à jour avec succès",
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
/** Commandes affectées à un livreur */
const mesLivraisons = async (req, res) => {
    try {
        const { ID_EMPLOYE } = req.query
        if (!ID_EMPLOYE) {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "ID_EMPLOYE obligatoire",
            })
        }

        const affectations = await Commande_affectation.findAll({
            where: { ID_EMPLOYE },
            order: [["DATE_AFFECTATION", "DESC"]],
            include: [
                {
                    model: commande,
                    as: "commande",
                    required: true,
                    include: [
                        { model: clients, as: "client" },
                        { model: produits, as: "produit" },
                    ],
                },
            ],
        })

        const data = affectations.map((a) => ({
            ...a.commande.toJSON(),
            DATE_AFFECTATION: a.DATE_AFFECTATION,
            ID_EMPLOYE: a.ID_EMPLOYE,
        }))

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Livraisons du livreur récupérées avec succès",
            result: { data, totalRecords: data.length },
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


const updatecommandeStatus = async (req, res) => {
    try {
        const { ID_COMMANDE } = req.params
        const { ID_STATUT } = req.body

        const commandes = await commande.findByPk(ID_COMMANDE)
        if (!commandes) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Commande non trouvée",
            })
        }

       const result = await commande.update(
        { ID_STATUT :ID_STATUT },{
            where: { ID_COMMANDE },
        }
       )

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Statut de la commande mis à jour avec succès",
            result: result,
        })
    } catch (error) {
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: error.message || "Erreur interne du serveur",
        })
    }
}


const fetchcommandeaffectation = async (req, res) => {
    try {
        const {ID_EMPLOYE } = req.query

        const whereCondition = {}
        if (ID_EMPLOYE) {
            whereCondition.ID_EMPLOYE = ID_EMPLOYE
        }
        const affectations = await Commande_affectation.findAll({
            where:{
                ...whereCondition,
            } 
            ,  
            include: [
                {
                    model: commande,
                    as: "commande",
                },
                {
                    model: employes,
                    as: "employe",
                }
            ],
        })

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des affectations de commande récupérée avec succès",
            result: affectations,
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
    updatecommandeStatus,
    findOne,
    updatecommande,
    affectationCommande,
    fetchcommandeaffectation,
    mesLivraisons
}


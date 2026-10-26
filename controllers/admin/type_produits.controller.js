const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const typeproduit = require("../../models/admin/Type_produits")

/**
 * Créer un nouveau type de produit
 */
const createTypeproduits = async (req, res) => {
    try {
        const { DESCRIPTION } = req.body

        // Validation
        const validation = new Validation(req.body, {
            DESCRIPTION: { required: true },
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

        const result = await typeproduit.create({
            DESCRIPTION,
        })

        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Type de produit créé avec succès.",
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
 * Lister tous les types de produits (avec pagination, tri, recherche)
 */
const findAlltypeproduit = async (req, res) => {
    try {
        const { first = 0, sortField, sortOrder, search } = req.query
        const defaultSortDirection = "DESC"

        // Définir les colonnes de tri possibles
        const sortableColumns = {
            DESCRIPTION: "DESCRIPTION",
        }

        let orderColumn = sortableColumns[sortField] || "ID_TYPE_PRODUITS"
        let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

        // Recherche globale
        let whereCondition = {}
        if (search && search.trim()) {
            whereCondition = {
                [Op.or]: [{ DESCRIPTION: { [Op.substring]: search } }],
            }
        }

        const result = await typeproduit.findAndCountAll({
            offset: parseInt(first),
            order: [[orderColumn, orderDirection]],
            where: whereCondition,
        })

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des types de produits récupérée avec succès",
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
 * Supprimer une ou plusieurs publications (par ID)
 */
const deleteitems = async (req, res) => {
    try {
        const { ids } = req.body
        const itemsIds = JSON.parse(ids)
        await typeproduit.destroy({
            where: { ID_TYPE_PRODUITS: { [Op.in]: itemsIds } },
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Type(s) de culture supprimé(s) avec succès",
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
 * Trouver une publication par son ID
 */
const findOne = async (req, res) => {
    try {
        const { ID_TYPE_PRODUIT } = req.params
        const publication = await typeproduit.findByPk(ID_TYPE_PRODUIT)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Type de produit non trouvé",
            })
        }
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Type de produit trouvé",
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
 * Mettre à jour un type de produit
 */
const updatetypeproduits = async (req, res) => {
    try {
        const { ID_TYPE_PRODUIT } = req.params

        const { DESCRIPTION } = req.body

        const publication = await typeproduit.findByPk(ID_TYPE_PRODUIT)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Type de produit non trouvé",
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

        await typeproduit.update(
            {
                DESCRIPTION: DESCRIPTION || publication.DESCRIPTION,
            },
            { ID_TYPE_PRODUIT: ID_TYPE_PRODUIT },
        )

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Type de produit mis à jour avec succès",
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

module.exports = {
    createTypeproduits,
    findAlltypeproduit,
    deleteitems,
    findOne,
    updatetypeproduits,
}

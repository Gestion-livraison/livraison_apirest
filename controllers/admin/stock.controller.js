const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const stocks = require("../../models/admin/Stock")
const produits = require("../../models/admin/Produits")
const typeproduits = require("../../models/admin/Type_produits")

/*
permet de creer un stock 
*/

const createstock = async (req, res) => {
    try {
        const { ID_PRODUIT, QUANTITE } = req.body
        // Validation
        const validation = new Validation(req.body, {
            ID_PRODUIT: { required: true },
            QUANTITE: { required: true },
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

        const result = await stocks.create({
            ID_PRODUIT,
            QUANTITE,
        })
        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Stock créé avec succès.",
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
 * Lister tous les  stocks (avec pagination, tri, recherche)
 */
const findAllstock = async (req, res) => {
    try {
        const { first = 0, sortField, sortOrder, search } = req.query
        const defaultSortDirection = "DESC"

        // Définir les colonnes de tri possibles
        const sortableColumns = {
            ID_STOCK: "ID_STOCK",
            ID_PRODUIT: "ID_PRODUIT",
            QUANTITE: "QUANTITE",

        }

        let orderColumn = sortableColumns[sortField] || "ID_STOCK"
        let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

        // Recherche globale
        let whereCondition = {}
        if (search && search.trim()) {
            whereCondition = {
                [Op.or]: [{ DESCRIPTION: { [Op.substring]: search } }],
            }
        }

        const result = await stocks.findAndCountAll({
            offset: parseInt(first),
            order: [[orderColumn, orderDirection]],
            include: [

                {
                    model: produits,
                    as: "produit",
                    include: [
                        {
                            model: typeproduits,
                            as: "typeproduit",
                        }
                    ]
                },
            ],
            where: whereCondition,
        })

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des stocks récupérée avec succès",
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

module.exports = {
    createstock,
    findAllstock
}
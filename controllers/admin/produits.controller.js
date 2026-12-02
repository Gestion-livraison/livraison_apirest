const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const produits = require("../../models/admin/Produits")
const typeproduits = require("../../models/admin/Type_produits")
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")
const CategorieUpload = require("../../class/uploads/CategorieUpload")
/**
 * Créer un nouveau produits
 */
const createproduits = async (req, res) => {
    try {
        const { ID_TYPE_PRODUITS, DESCRIPTION, PRIX_UNITAIRE } = req.body
        const files = req.files || {}
        const data = { ...files, ...req.body }
        // Validation
        const validation = new Validation(data, {
            DESCRIPTION: { required: true },
            ID_TYPE_PRODUITS: { required: true },
            PRIX_UNITAIRE: { required: true },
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

          const CategorieUploads = new CategorieUpload()
      const filenames = {}

      const fileKeys = [
         "LOGO_PATH",
      ]
       for (const key of fileKeys) {
         if (files[key]) {
            const { fileInfo } = await CategorieUploads.upload(files[key], false)
            filenames[key] = `${req.protocol}://${req.get("host")}/${IMAGES_DESTINATIONS.categorie}/${fileInfo.fileName}`
         }
      }
        const result = await produits.create({
            ID_TYPE_PRODUITS,
            DESCRIPTION,
            PRIX_UNITAIRE,
             ...filenames,
        })

        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Produit créé avec succès.",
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
 * Lister tous les  produits (avec pagination, tri, recherche)
 */
const findAllproduits = async (req, res) => {
    try {
        const { first = 0, sortField, sortOrder, search } = req.query
        const defaultSortDirection = "DESC"

        // Définir les colonnes de tri possibles
        const sortableColumns = {
            DESCRIPTION: "DESCRIPTION",
            PRIX_UNITAIRE: "PRIX_UNITAIRE",
        }

        let orderColumn = sortableColumns[sortField] || "ID_PRODUITS"
        let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

        // Recherche globale
        let whereCondition = {}
        if (search && search.trim()) {
            whereCondition = {
                [Op.or]: [{ DESCRIPTION: { [Op.substring]: search } }],
            }
        }

        const result = await produits.findAndCountAll({
            offset: parseInt(first),
            order: [[orderColumn, orderDirection]],
            include: [
                {
                    model: typeproduits,
                    as: "typeproduit",
                }
            ],
            where: whereCondition,
        })

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des produits récupérée avec succès",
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
 * Supprimer une ou plusieurs produits (par ID)
 */
const deleteitems = async (req, res) => {
    try {
        const { ids } = req.body
        const itemsIds = JSON.parse(ids)
        await produits.destroy({
            where: { ID_PRODUITS: { [Op.in]: itemsIds } },
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Produit(s) supprimé(s) avec succès",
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
 * Trouver un produit par son ID
 */
const findOne = async (req, res) => {
    try {
        const { ID_PRODUITS } = req.params
        const publication = await produits.findByPk(ID_PRODUITS)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Produit non trouvé",
            })
        }
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Produit trouvé",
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
 * Mettre à jour un produit
 */
const updateproduits = async (req, res) => {
    try {
        const { ID_PRODUITS } = req.params

        const { ID_TYPE_PRODUITS, DESCRIPTION, PRIX_UNITAIRE } = req.body

        const publication = await produits.findByPk(ID_PRODUITS)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Produit non trouvé",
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

        await produits.update(
            {
                ID_TYPE_PRODUITS: ID_TYPE_PRODUITS || publication.ID_TYPE_PRODUITS,
                DESCRIPTION: DESCRIPTION || publication.DESCRIPTION,
                PRIX_UNITAIRE: PRIX_UNITAIRE || publication.PRIX_UNITAIRE,
            },{
            where: { ID_PRODUITS: ID_PRODUITS }},
        )

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Produit mis à jour avec succès",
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
    createproduits,
    findAllproduits,
    deleteitems,
    findOne,
    updateproduits,
}

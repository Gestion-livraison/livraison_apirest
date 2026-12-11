const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const clients = require("../../models/admin/Clients")
const Users = require("../../models/admin/Users")
const bcrypts = require("bcrypt");

/**
 * Créer un nouveau clients
 */
const createClients = async (req, res) => {
    try {
       
const { ID_TYPE_CLIENT, NOM, PRENOM, EMAIL, TELEPHONE, ADRESSE, PASSWORD } = req.body

        // Validation
        const validation = new Validation(req.body, {
            NOM: { required: true },
            PRENOM: { required: true },
            EMAIL: { required: true },
            TELEPHONE: { required: true },
            ADRESSE: { required: true },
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

        const result = await clients.create({
            ID_TYPE_CLIENT,
            NOM,
            PRENOM,
            EMAIL,
            TELEPHONE,
            ADRESSE,
        })
        const lastid = result.toJSON().ID_CLIENT
     
const pwd = bcrypts.hashSync(PASSWORD ? String(PASSWORD) : "123456", 10)

        await Users.create({
            USER_NAME: EMAIL,
            TELEPHONE,
            ID_CLIENT: lastid,
            PASSWORD: pwd,
            STATUT: 1,
        })

        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Client créé avec succès.",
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
const findAllclients = async (req, res) => {
    try {
        const { first = 0, sortField, sortOrder, search } = req.query
        const defaultSortDirection = "DESC"

        // Définir les colonnes de tri possibles
        const sortableColumns = {
            NOM: "NOM",
            PRENOM: "PRENOM",
            EMAIL: "EMAIL",
            TELEPHONE: "TELEPHONE",
        }

        let orderColumn = sortableColumns[sortField] || "ID_CLIENT"
        let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

        // Recherche globale
        let whereCondition = {}
        if (search && search.trim()) {
            whereCondition = {
                [Op.or]: [{ NOM: { [Op.substring]: search } }],
            }
        }

        const result = await clients.findAndCountAll({
            offset: parseInt(first),
            order: [[orderColumn, orderDirection]],
            where: whereCondition,
        })

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des clients récupérée avec succès",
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
 * Supprimer une ou plusieurs clients (par ID)
 */
const deleteitems = async (req, res) => {
    try {
        const { ids } = req.body
        const itemsIds = JSON.parse(ids)
        await clients.destroy({
            where: { ID_CLIENT: { [Op.in]: itemsIds } },
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Client(s) supprimé(s) avec succès",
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
 * Trouver un client par son ID
 */
const findOne = async (req, res) => {
    try {
        const { ID_CLIENT } = req.params
        const publication = await clients.findByPk(ID_CLIENT)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Client non trouvé",
            })
        }
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Client trouvé",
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
 * Mettre à jour un client
 */
const updateClients = async (req, res) => {
    try {
        const { ID_CLIENT } = req.params
        const { NOM, PRENOM, EMAIL, TELEPHONE, ADRESSE } = req.body

        const publication = await clients.findByPk(ID_CLIENT)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Client non trouvé",
            })
        }

        const validation = new Validation(req.body, {
            NOM: { required: true },
            PRENOM: { required: true },
            EMAIL: { required: true },
            TELEPHONE: { required: true },
            ADRESSE: { required: true },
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

        await clients.update(
            {
                NOM: NOM || publication.NOM,
                PRENOM: PRENOM || publication.PRENOM,
                EMAIL: EMAIL || publication.EMAIL,
                TELEPHONE: TELEPHONE || publication.TELEPHONE,
                ADRESSE: ADRESSE || publication.ADRESSE,
            },
            { where: { ID_CLIENT } },
        )

        const result = await clients.findByPk(ID_CLIENT)
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Client mis à jour avec succès",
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
module.exports = {
    createClients,
    findAllclients,
    deleteitems,
    findOne,
    updateClients,
}

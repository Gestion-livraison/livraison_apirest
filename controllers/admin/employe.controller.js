const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const employe = require("../../models/admin/Employe")
const Users = require("../../models/admin/Users")
const bcrypts = require("bcrypt");
const profiles = require('../../models/admin/Profils');

/**
 * Créer un nouveau employé
 */
const createEmploye = async (req, res) => {
    try {
        const { ID_TYPE_CLIENT, NOM, PRENOM, EMAIL, TELEPHONE } = req.body

        // Validation
        const validation = new Validation(req.body, {
            NOM: { required: true },
            PRENOM: { required: true },
            EMAIL: { required: true },
            TELEPHONE: { required: true },
          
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

        const result = await employe.create({
            ID_TYPE_CLIENT,
            NOM,
            PRENOM,
            EMAIL,
            TELEPHONE,
        })
        const lastid = result.toJSON().ID_EMPLOYE
        const pwd = bcrypts.hashSync("123456", 10)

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
            message: "Employé créé avec succès.",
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
 * Lister tous les  employés (avec pagination, tri, recherche)
 */
const findAllEmployes = async (req, res) => {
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

        let orderColumn = sortableColumns[sortField] || "ID_CLIENTS"
        let orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection

        // Recherche globale
        let whereCondition = {}
        if (search && search.trim()) {
            whereCondition = {
                [Op.or]: [{ NOM: { [Op.substring]: search } }],
            }
        }

        const result = await employe.findAndCountAll({
            offset: parseInt(first),
            order: [[orderColumn, orderDirection]],
            include: [
                {
                    model: Users,
                    as: "user",
                    include: [
                        {
                            model: profiles,
                            as: "profil"
                        }
                    ]
                }
            ],
            where: whereCondition,
        })

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des employés récupérée avec succès",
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
 * Supprimer une ou plusieurs employés (par ID)
 */
const deleteitems = async (req, res) => {
    try {
        const { ids } = req.body
        const itemsIds = JSON.parse(ids)
        await employe.destroy({
            where: { ID_EMPLOYE: { [Op.in]: itemsIds } },
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Employé(s) supprimé(s) avec succès",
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
 * Trouver un employé par son ID
 */
const findOne = async (req, res) => {
    try {
        const { ID_EMPLOYE } = req.params
        const publication = await employe.findByPk(ID_EMPLOYE)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Employé non trouvé",
            })
        }
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Employé    trouvé",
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
 * Mettre à jour un employé
 */
const updateEmployes = async (req, res) => {
    try {
        const { ID_EMPLOYE } = req.params

        const { NOM, PRENOM, EMAIL, TELEPHONE } = req.body

        const publication = await employe.findByPk(ID_EMPLOYE)
        if (!publication) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Employé non trouvé",
            })
        }

        // Validation optionnelle
        const validation = new Validation(req.body, {
            NOM: { required: true },
            PRENOM: { required: true },
            EMAIL: { required: true },
            TELEPHONE: { required: true },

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

        await employe.update(
            {
                NOM: NOM || publication.NOM,
                PRENOM: PRENOM || publication.PRENOM,
                EMAIL: EMAIL || publication.EMAIL,
                TELEPHONE: TELEPHONE || publication.TELEPHONE,

            },
            { ID_EMPLOYE: ID_EMPLOYE },
        )
       
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Employé mis à jour avec succès",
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
    createEmploye,
    findAllEmployes,
    deleteitems,
    findOne,
    updateEmployes,
}

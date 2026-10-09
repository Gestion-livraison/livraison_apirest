
const express = require("express");
const Validation = require("../../class/Validation");
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");

// const { Op } = require("sequelize")

const sidebar_item_groups = require("../../models/Sidebar_items_groups")
const Sidebar_items = require("../../models/Sidebar_items")
const Profil_sidebar_items = require("../../models/Profil_sidebar_items")
// const sequelize = require("../../utils/sequelize")
const Utilisateurs = require("../../models/Employes")
const Profil = require("../../models/Type_employes")
/**
 * CONTROLLER COMMENTAIRE
 * @date  22/03/2024
 * @param {express.Request} req
 * @param {express.Response} res
 *  COMMENTAIRE  NOM_GROUP_INTL, COMMENTAIRE_TEXT}
 * @author abdillah <abdillah@mediabox.bi>
 */

/**
 *@author abdillah <abdillah@mediabix.bi>
 FONCTION POUR LA CREATION DE COMMENTAIRE 

 * **/
const createProfilSidebar = async (req, res) => {
   try {
      const { NOM_GROUP, ICON } = req.body
      const data = { ...req.body }
      const validation = new Validation(data, {
         NOM_GROUP: {
            required: true,
            length: [1, 50],
            alpha: true,
         },

         ICON: {
            required: true,
            number: true,
         },
      })

      await validation.run()
      const isValid = await validation.isValidate()
      if (!isValid) {
         const errors = await validation.getErrors()
         res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation de données",
            result: errors,
         })
      }

      const result = await sidebar_item_groups.create({
         NOM_GROUP,
         ICON,
      })

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "Infrations  a été crée avec suces.",
         result: result,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const findAllProfilSidebar = async (req, res) => {
   try {
      // const { PROFIL_ID } = req.query
      // var Is_con = {}
      // if (PROFIL_ID) {
      //    Is_con = { ID_PROFIL: req.profilId }
      // }

      const result = await Profil_sidebar_items.findAndCountAll(
         {
         attributes: [
            // [sequelize.col("sidebar_item.NOM"), "NOM"],
            // [sequelize.col("sidebar_item.sidebar_group.NOM_GROUP"), "NOM_GROUP"],
            "ID_PROFIL",
            "CAN_READ",
            "CAN_CREATE",
            "CAN_DELETE",
            "CAN_PROCESS",
            "ID_ITEM",
         ],
         where: {
            ID_PROFIL: req.user.PROFIL_ID,
         },
         //  where: {
         //    ID_PROFIL: 3,
         // },
         include: [
            {
               model: Sidebar_items,
               as: "sidebar_item",
               include: [{ model: sidebar_item_groups, as: "sidebar_items_groups" }],
            },
         ],
         distinct: true,
      })

      const data = result.rows.map((rowObject) => {
         const row = rowObject.toJSON()
         const NOM_GROUP_ = row.NOM_GROUP_ ? JSON.parse(row.NOM_GROUP_) : null
         var NOM_GROUP = row.NOM_GROUP
         if (NOM_GROUP_ && NOM_GROUP_[req.getLocale()]) {
            NOM_GROUP = NOM_GROUP_[req.getLocale()]
         }
         return {
            ...row,
            NOM_GROUP,
         }
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des sidebar items groups ",
         result: {
            data: data,
            totalRecords: result.count,
         },
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const findUserInfo = async (req, res) => {
   try {
      const userObject = await Utilisateurs.findOne({
         where: { ID_USER: req.user.ID_USER },
         include: [
            {
               model: Profil,
               as: "profil",
               //  attributes: ["PROFIL_ID", "STATUT"],
               required: true,
               include: [
                  {
                     model: Profil_sidebar_items,
                     attributes: ["ID_ITEM", "CAN_READ", "CAN_CREATE", "CAN_DELETE", "CAN_PROCESS"],
                     as: "profil_item",
                     required: false,
                  },
               ],
            },
         ],
         order: [
            [
               { model: Profil, as: "profil_utilisateurs" },
               { model: Profil_sidebar_items, as: "profil_item" },
               "ID_ITEM",
               "ASC",
            ],
         ],
      })

      if (userObject) {
         const user = userObject.toJSON()

         let userRoles
         const roles = user.profil_utilisateurs.profil_item.map((role) => {
            return role
         })
         userRoles = {
            ...user,
            profil_utilisateurs: {
               ...user.profil_utilisateurs,
               profil_item: roles,
            },
         }
         const { ...other } = userRoles
         res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "L'utilisateur est trouvé",
            result: other,
         })
      } else {
         res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Utilisateur non trouvée",
         })
      }
   } catch (error) {
      console.log(error)
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const findOneProfilSidebar = async (req, res) => {
   try {
      const { ID_ITEM_GROUP } = req.params
      const sideabrItemsGroups = await sidebar_item_groups.findOne({
         where: {
            ID_ITEM_GROUP,
         },
      })
      if (sideabrItemsGroups) {
         res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "sideabr Items Groups",
            result: sideabrItemsGroups,
         })
      } else {
         res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "sideabr Items Groups non trouvé",
         })
      }
   } catch (error) {
      console.log(error)
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const updateProfilSidebar = async (req, res) => {
   try {
      const { ID_ITEM_GROUP } = req.params
      const { NOM_GROUP, ICON } = req.body
      const data = { ...req.body }

      const validation = new Validation(data, {
         NOM_GROUP: {
            required: true,
            length: [1, 245],
            alpha: true,
         },
         ICON: {
            required: true,
         },
      })

      await validation.run()
      const isValid = await validation.isValidate()
      if (!isValid) {
         const errors = await validation.getErrors()
         return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation de données",
            result: errors,
         })
      }

      const ProfilSidebar = await sidebar_item_groups.update(
         {
            NOM_GROUP,
            ICON,
         },
         {
            where: { ID_ITEM_GROUP: ID_ITEM_GROUP },
         },
      )

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "L'sidebar Items group a été modifié avec succes",
         result: ProfilSidebar,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const deleteProfilSidebar = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)

      await sidebar_item_groups.destroy({
         where: {
            ID_ITEM_GROUP: itemsIds,
         },
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Les éléments ont été supprimés avec succes.",
      })
   } catch (error) {
      console.log(error)
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

module.exports = {
   createProfilSidebar,
   findAllProfilSidebar,
   findOneProfilSidebar,
   updateProfilSidebar,
   deleteProfilSidebar,
   findUserInfo,
}

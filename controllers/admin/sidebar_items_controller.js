// const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")

const Validation = require("../../class/Validation")
// const { Op } = require("sequelize")

const Sidebar_items = require("../../models/admin/Sidebar_itemsold")
const Sidebar_items_groups = require("../../models/admin/Sidebar_items_groups")
const Profil_sidebar_items = require("../../models/admin/Profil_sidebar_items")

/**
 * CONTROLLER COMMENTAIRE
 * @date  22/03/2024
 * @param {express.Request} req
 * @param {express.Response} res
 *  COMMENTAIRE  NOM, COMMENTAIRE_TEXT}
 * @author abdillah <abdillah@mediabox.bi>
 */

/**
 *@author abdillah <abdillah@mediabix.bi>
 FONCTION POUR LA CREATION DE COMMENTAIRE 

 * **/
const createSidebarItem = async (req, res) => {
   try {
      const { ID_ITEM_GROUP, NOM, LIEN, ICON_PATH } = req.body
      const data = { ...req.body }
      const validation = new Validation(
         data,
         {
            // ID_ITEM_GROUP: {
            //   required: true,
            //   alpha: true,
            // },
            NOM: {
               required: true,
               alpha: true,
               length: [1, 50],
            },

            LIEN: {
               alpha: true,
            },
         },
         {
            // ID_ITEM_GROUP: {
            //   required: "Ce champ est obligatoire",
            //   alpha:
            //     "Ce champ doit contenir uniquement des caractères alphanumériques.",
            // },
            NOM: {
               required: "Ce champ est obligatoire",
               alpha: "Ce champ doit contenir uniquement des caractères alphanumériques.",
               length: "L'item du sidebar doit contenir les caractères compris entre 1 et 50",
            },

            LIEN: {
               alpha: "Ce champ doit contenir uniquement des caractères alphanumériques.",
            },
         },
      )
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
      const result = await Sidebar_items.create({
         ID_ITEM_GROUP,
         NOM,
         LIEN,
         ICON_PATH,
      })

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "L'item du sidebar a ete cree avec succes",
         result: result,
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
const findAllSidebarItems = async (req, res) => {
   try {
      const result = await Sidebar_items.findAndCountAll({
         include: [{ model: Sidebar_items_groups, as: "sidebar_items_groups" }],
         distinct: true,
      })

      const data = result.rows.map((rowObject) => {
         const row = rowObject.toJSON()
         const NOM_ = row.NOM_ ? JSON.parse(row.NOM_) : null
         var NOM = row.NOM
         if (NOM_ && NOM_[req.getLocale()]) {
            NOM = NOM_[req.getLocale()]
         }
         return {
            ...row,
            NOM,
         }
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des Sidebar items ",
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

const findAllSidebarItemsNUll = async (req, res) => {
   try {
      // const { PROFIL_ID } = req.query
      // var Is_con = {}
      // if (PROFIL_ID) {
      //    Is_con = { ID_PROFIL: req.profilId }
      // }

      const result = await Sidebar_items.findAndCountAll({
         where: {
            ID_ITEM_GROUP: null,
         },
         include: [
            {
               model: Profil_sidebar_items,
               as: "sidebar_profils",
               // where: {
               //    ID_PROFIL: req.user.PROFIL_ID,
               // },
            },
         ],
         distinct: true,
      })

      const data = result.rows.map((rowObject) => {
         const row = rowObject.toJSON()
         const NOM_INTL = row.NOM_INTL ? JSON.parse(row.NOM_INTL) : null
         var NOM = row.NOM
         if (NOM_INTL && NOM_INTL[req.getLocale()]) {
            NOM = NOM_INTL[req.getLocale()]
         }
         return {
            ...row,
            NOM,
         }
      })

      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Liste des Sidebar items ",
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
const findOneSidebarItems = async (req, res) => {
   try {
      const { ID_ITEM } = req.params
      const SidebarItems = await Sidebar_items.findOne({
         where: {
            ID_ITEM,
         },
      })
      if (SidebarItems) {
         res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Sidebar Items",
            result: SidebarItems,
         })
      } else {
         res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Infrations non trouvé",
         })
      }
   } catch (error) {
      console.log(error)
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const updateSidebarItems = async (req, res) => {
   try {
      const { ID_ITEM } = req.params
      const { ID_ITEM_GROUP, NOM, LIEN, ICON_PATH } = req.body
      const data = { ...req.body }

      const validation = new Validation(data, {
         NOM: {
            required: true,
            number: true,
         },
         ID_ITEM_GROUP: {
            required: true,
            length: [1, 245],
            alpha: true,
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

      const SidebarItems = await Sidebar_items.update(
         {
            ID_ITEM_GROUP,
            NOM,
            LIEN,
            ICON_PATH,
         },
         {
            where: { ID_ITEM: ID_ITEM },
         },
      )

      res.status(RESPONSE_CODES.CREATED).json({
         statusCode: RESPONSE_CODES.CREATED,
         httpStatus: RESPONSE_STATUS.CREATED,
         message: "Le Sidebar items a été modifié avec succes",
         result: SidebarItems,
      })
   } catch (error) {
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur, réessayer plus tard",
      })
   }
}

const deleteSidebarItems = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)

      await Sidebar_items.destroy({
         where: {
            ID_ITEM: itemsIds,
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
   createSidebarItem,
   findAllSidebarItems,
   findOneSidebarItems,
   updateSidebarItems,
   deleteSidebarItems,
   findAllSidebarItemsNUll,
}

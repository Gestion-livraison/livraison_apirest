const express = require("express");
const Validation = require("../../class/Validation");
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
// const generateToken = require("../../utils/generateToken");
const Utilisateurs = require("../../models/admin/Users");
const bcrypt = require("bcrypt");
const {
  APP_ACCESS_TOKEN_MAX_AGE,
} = require("../../config/app");
const jwt = require("jsonwebtoken");
const profiles = require("../../models/admin/Profils");
const Profil_sidebar_items = require("../../models/admin/Profil_sidebar_items");
// const chauffeur = require("../../models/admin/Chauffeur");


/**
 * Permet de vérifier la connexion d'un utilisateur
 * @author  <>
 * @param {express.Request} res
 * @param {express.Response} res
 */

const login = async (req, res) => {
   try {
      const { USER_NAME, PASSWORD } = req.body
      const validation = new Validation(
         req.body,
         {
            USER_NAME: {
               required: true,
            },
            PASSWORD: {
               required: true,
            },
         },
         {
            PASSWORD: {
               required: "champs obligatoire",
            },
            USER_NAME: {
               required: "champs obligatoire",
            },
         },
      )
      await validation.run()
      const isValid = await validation.isValidate()
      const errors = await validation.getErrors()
      if (!isValid) {
         return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
            statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            message: "Problème de validation de données",
            result: errors,
         })
      }
      

      const userObject = await Utilisateurs.findOne({
         where: {
            USER_NAME: USER_NAME,
            // IS_ACTIF: 1,
            // PROFIL_ID: { [Op.notIn]: [6, 7, 16, 14, 12] },
         },
         include: [
            {
               model: profiles,
               as: "profile",
               include: [
                  {
                     model: Profil_sidebar_items,
                     as: "profil_sidebar_items",
                     // include: [
                     //    {
                     //       model: Sidebar_items,
                     //       as: "sidebar_item",
                     //    },
                     // ],
                  },
               ],
            },
            // {
            //    model:chauffeur,
            //    as:'chauffeur'
            // }
         ],
      })
      // return console.log("req.body",userObject)
 
      if (userObject) {
         const validPASSWORD = await bcrypt.compare(PASSWORD, userObject.PASSWORD)
         if (validPASSWORD) {
            const tokenData = {
               USER_ID: userObject?.USER_ID,
               PROFIL_ID: userObject?.PROFIL_ID,
            }
            const TOKEN = jwt.sign(tokenData, process.env.JWT_PRIVATE_KEY, {
               expiresIn: APP_ACCESS_TOKEN_MAX_AGE,
            })

            // saving notification token and refresh token

            const { ...other } = userObject

            if (userObject.IS_ACTIF === 0) {
               return res.status(RESPONSE_CODES.UNAUTHORIZED).json({
                  statusCode: RESPONSE_CODES.UNAUTHORIZED,
                  httpStatus: RESPONSE_STATUS.UNAUTHORIZED,
                  message: "Oops! Ce compte est désactivé.",
               })
            }

            // Continue with login process if user is active

            res.status(RESPONSE_CODES.CREATED).json({
               statusCode: RESPONSE_CODES.CREATED,
               httpStatus: RESPONSE_STATUS.CREATED,
               message: "Vous êtes connecté avec succès",
               result: {
                  ...other.dataValues,
                  TOKEN,
               },
            })
         } else {
            validation.setError("main", "Identifiants incorrects")
            const errors = await validation.getErrors()
            res.status(RESPONSE_CODES.NOT_FOUND).json({
               statusCode: RESPONSE_CODES.NOT_FOUND,
               httpStatus: RESPONSE_STATUS.NOT_FOUND,
               message: "Identifiants incorrects",
               result: errors,
            })
         }
      } else {
         validation.setError("main", "Identifiants incorrects")
         const errors = await validation.getErrors()
         res.status(RESPONSE_CODES.NOT_FOUND).json({
            statusCode: RESPONSE_CODES.NOT_FOUND,
            httpStatus: RESPONSE_STATUS.NOT_FOUND,
            message: "Utilisateur n'existe pas",
            result: errors,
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
/**
 * Permet de vérifier la déconnexion d'un utilisateur
 * @author  <>
 * @param {express.Request} res
 * @param {express.Response} res
 */
/** Change le mot de passe : l'ancien mot de passe prouve l'identité */
const changerMotDePasse = async (req, res) => {
   try {
      const { USER_NAME, ANCIEN_PASSWORD, NOUVEAU_PASSWORD } = req.body;

      const refuser = (code, status, message) => {
         return res.status(code).json({
            statusCode: code,
            httpStatus: status,
            message,
         });
      };

      if (!USER_NAME || !ANCIEN_PASSWORD || !NOUVEAU_PASSWORD) {
         return refuser(
            RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            "Tous les champs sont obligatoires"
         );
      }

      if (String(NOUVEAU_PASSWORD).length < 6) {
         return refuser(
            RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            "Le nouveau mot de passe doit contenir au moins 6 caractères"
         );
      }

      if (NOUVEAU_PASSWORD === ANCIEN_PASSWORD) {
         return refuser(
            RESPONSE_CODES.UNPROCESSABLE_ENTITY,
            RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
            "Le nouveau mot de passe doit être différent de l'ancien"
         );
      }

      const user = await Utilisateurs.findOne({
         where: { USER_NAME },
      });

      if (!user) {
         return refuser(
            RESPONSE_CODES.NOT_FOUND,
            RESPONSE_STATUS.NOT_FOUND,
            "Utilisateur introuvable"
         );
      }

      const ancienOk = await bcrypt.compare(
         String(ANCIEN_PASSWORD),
         user.PASSWORD
      );

      if (!ancienOk) {
         return refuser(
            RESPONSE_CODES.UNAUTHORIZED,
            RESPONSE_STATUS.UNAUTHORIZED,
            "Ancien mot de passe incorrect"
         );
      }

      const hash = await bcrypt.hash(String(NOUVEAU_PASSWORD), 10);

      const [updated] = await Utilisateurs.update(
         { PASSWORD: hash },
         { where: { USER_ID: user.USER_ID } }
      );

      if (updated === 0) {
         return refuser(
            RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            "La modification du mot de passe a échoué"
         );
      }

      return res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Mot de passe modifié avec succès",
      });

   } catch (error) {
      console.error("Erreur changerMotDePasse :", error);

      return res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
         statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
         httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
         message: error.message || "Erreur interne du serveur",
      });
   }
};
module.exports = {
  login,
  changerMotDePasse,
};

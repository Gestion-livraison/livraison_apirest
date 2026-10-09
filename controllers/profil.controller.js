//controller pour la Gestion des Profils
const jwt = require("jsonwebtoken");
const Validation = require("../class/Validation");
const path = require("path");
const bcrypt = require("bcrypt");
const RESPONSE_CODES= require("../constants/RESPONSE_CODES");
const RESPONSE_STATUS= require("../constants/RESPONSE_STATUS");
const { ConnectionError } = require("sequelize");
const Profils = require("../models/Profils");



const findAllProfil = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search } = req.query;

    const defaultSortField = "ID_PROFIL";
    const defaultSortDirection = "DESC";
    const sortColumns = {
      getProfil: {
        as: "typeProfil",
        fields: {
          ID_PROFIL: "ID_PROFIL",
          PROFIL_DESCR: "PROFIL_DESCR",
        }
      }
    };

    let orderColumn, orderDirection;
    let sortModel;

    // Sorting
    if (sortField) {
      for (let key in sortColumns) {
        if (sortColumns[key].fields.hasOwnProperty(sortField)) {
          sortModel = sortColumns[key].as; // Utilisez l'alias
          orderColumn = sortColumns[key].fields[sortField];
          break;
        }
      }
    }

    // Si aucun ordre n'a été défini, utilisez la valeur par défaut
    if (!orderColumn || !sortModel) {
      orderColumn = sortColumns.getProfil.fields[defaultSortField]; // Corrigez ici
      sortModel = sortColumns.getProfil.as; // Corrigez ici
    }

    // Ordering
    orderDirection = sortOrder == 1 ? 'ASC' : (sortOrder == -1 ? 'DESC' : defaultSortDirection);

    // Searching
    const globalSearchColumns = ['PROFIL_DESCR'];
    let globalSearchWhereLike = {};
    if (search && search.trim() !== "") {
      const searchWildCard = {};
      globalSearchColumns.forEach(column => {
        searchWildCard[column] = {
          [Op.substring]: search
        };
      });
      globalSearchWhereLike = {
        [Op.or]: searchWildCard
      };
    }

    const result = await Profils.findAndCountAll({
      limit: parseInt(rows),
      offset: parseInt(first),
      order: [[orderColumn, orderDirection]], // Correction ici
      where: {
        ...globalSearchWhereLike,
      },
    });

    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des Profils",
      result: {
        data: result.rows,
        totalRecords: result.count, // Utilisez count pour obtenir le total
      }
    });
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
};

//fonction pour creer une Profil 
const createProfil = async (req, res) => {
    try {
      const {PROFIL_DESCR } = req.body;
      const data = { ...req.body };
        const validation = new Validation(data, {
          PROFIL_DESCR: {
                required: true,             
            } 
                          
        })

        await validation.run();
        const isValid = await validation.isValidate();
        if (!isValid) {
            const errors = await validation.getErrors();
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Problème de validation des données",
                result: errors,
            });
        }
  
  
      const depense_create = await Profils.create({
        PROFIL_DESCR:PROFIL_DESCR,  
            
      });
  
      res.status(RESPONSE_CODES.CREATED).json({
        statusCode: RESPONSE_CODES.CREATED,
        httpStatus: RESPONSE_STATUS.CREATED,
        message: "Votre Profil  a été crée avec succes",
        result: depense_create,
      });
  
    } catch (error) {
      console.log(error);
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
        statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
        httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
        message: "Erreur interne du serveur, réessayer plus tard",
      });
    }
  };
  //fonction pour afficher une seule Profil 
const getOneProfil = async (req, res) => {
    try {
      const { ID_PROFIL} = req.params;
      const type_employe_get_one = await Profils.findOne({
        where: {
          ID_PROFIL  ,
        },
  
      });
      if (type_employe_get_one) {
        res.status(RESPONSE_CODES.OK).json({
          statusCode: RESPONSE_CODES.OK,
          httpStatus: RESPONSE_STATUS.OK,
          message: "Profil  trouvée",
          result: type_employe_get_one,
        });
      } else {
        res.status(RESPONSE_CODES.NOT_FOUND).json({
          statusCode: RESPONSE_CODES.NOT_FOUND,
          httpStatus: RESPONSE_STATUS.NOT_FOUND,
          message: "Profil  non trouvée",
        });
      }
    } catch (error) {
      console.log(error);
      res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
        statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
        httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
        message: "Erreur interne du serveur, réessayer plus tard",
      });
    }
  };
  
  

//fonction pour faire la mise a jour du Profil 
const updateProfil = async (req, res) => {
  try {
    const { ID_PROFIL } = req.params;
    console.log('ID_PROFIL:', ID_PROFIL);

    const {PROFIL_DESCR} = req.body;
    const data = { ...req.body }
    const validation = new Validation(data, {
      PROFIL_DESCR: {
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
            message: "Probleme de validation des donnees",
            result: errors
        })
    }

    await Profils.update(
      {
        PROFIL_DESCR: PROFIL_DESCR,
      },
      {
        where: {
          ID_PROFIL: ID_PROFIL,
        },
      }
    );
    
    res.status(200).json({
      message: "Votre Profil  a été modifié avec succès",
      data: {
        PROFIL_DESCR,       
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).send("Erreur interne du serveur");
  }
};
//fonction pour supprimer une Profil 
const deleteProfil = async (req, res) => {
  try {
    const { ID_PROFIL  } = req.params;
    await Profils.destroy({
      where: {
        ID_PROFIL : ID_PROFIL ,
      },
    });
    res.status(200).json({
      message: "Votre Profil  a étée supprimé avec succès",
    });
  } catch (error) {
    console.log(error);
    res.status(500).send("Erreur interne du serveur");
  }
};




  

module.exports = {
    findAllProfil,
  updateProfil,
  deleteProfil,
  createProfil,
  getOneProfil, 
};

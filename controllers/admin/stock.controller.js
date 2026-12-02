const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const { Op } = require("sequelize")
const stocks = require("../../models/admin/Stock")
const produits = require("../../models/admin/Produits")
const typeproduits = require("../../models/admin/Type_produits")

/**
 * Valide et normalise le panier envoyé par le frontend.
 * - vérifie que PRODUITS est un tableau non vide
 * - vérifie ID_PRODUIT et QUANTITE (entier > 0) pour chaque ligne
 * - fusionne les doublons (même produit => quantités additionnées)
 * - recalcule les prix à partir de la base (on ne fait JAMAIS confiance
 *   aux prix envoyés par le client)
 *
 * Retourne { errors } en cas de problème, sinon { lignes, total }.
 */
const preparerPanier = async (body) => {
    const { PRODUITS } = body
    const errors = {}

    if (!Array.isArray(PRODUITS) || PRODUITS.length === 0) {
        errors.PRODUITS = ["Le panier est vide"]
        return { errors }
    }

    // 1. Validation de chaque ligne + fusion des doublons
    const quantiteParProduit = new Map()
    PRODUITS.forEach((ligne, index) => {
        const id = Number(ligne?.ID_PRODUIT)
        const qte = Number(ligne?.QUANTITE)

        if (!id) {
            errors[`PRODUITS.${index}.ID_PRODUIT`] = ["Champ obligatoire"]
        }
        if (!Number.isInteger(qte) || qte <= 0) {
            errors[`PRODUITS.${index}.QUANTITE`] = ["La quantité doit être un entier supérieur à 0"]
        }
        if (id && Number.isInteger(qte) && qte > 0) {
            quantiteParProduit.set(id, (quantiteParProduit.get(id) || 0) + qte)
        }
    })
    if (Object.keys(errors).length > 0) return { errors }

    // 2. Vérifier que les produits existent et récupérer leur prix réel
    const ids = [...quantiteParProduit.keys()]
    const produitsTrouves = await produits.findAll({
        where: { ID_PRODUITS: { [Op.in]: ids } },
    })
    const prixParProduit = new Map(produitsTrouves.map((p) => [p.ID_PRODUITS, Number(p.PRIX_UNITAIRE) || 0]))

    const inconnus = ids.filter((id) => !prixParProduit.has(id))
    if (inconnus.length > 0) {
        errors.PRODUITS = [`Produit(s) introuvable(s) : ${inconnus.join(", ")}`]
        return { errors }
    }

    // 3. Construire les lignes avec les totaux recalculés
    const lignes = ids.map((id) => {
        const quantite = quantiteParProduit.get(id)
        const prixUnitaire = prixParProduit.get(id)
        return {
            ID_PRODUIT: id,
            QUANTITE: quantite,
            PRIX_UNITAIRE: prixUnitaire,
            PRIX_TOTALE: prixUnitaire * quantite,
        }
    })
    const total = lignes.reduce((somme, l) => somme + l.PRIX_TOTALE, 0)

    return { lignes, total }
}

/**
 * Ne garde dans l'objet que les colonnes qui existent réellement dans le
 * modèle Stock (évite une erreur si PRIX_TOTALE n'est pas une colonne).
 */
const colonnesStock = (ligne) => {
    const data = { ID_PRODUIT: ligne.ID_PRODUIT, QUANTITE: ligne.QUANTITE }
    if (stocks.rawAttributes.PRIX_TOTALE) data.PRIX_TOTALE = ligne.PRIX_TOTALE
    if (stocks.rawAttributes.PRIX_UNITAIRE) data.PRIX_UNITAIRE = ligne.PRIX_UNITAIRE
    return data
}

/**
 * Ajoute une ligne au stock :
 * - si le produit a déjà une ligne de stock => on augmente sa quantité
 * - sinon => on crée une nouvelle ligne
 * Le verrou (LOCK.UPDATE) évite que deux enregistrements simultanés
 * du même produit écrasent la quantité l'un de l'autre.
 */
const ajouterAuStock = async (ligne, transaction) => {
    const existant = await stocks.findOne({
        where: { ID_PRODUIT: ligne.ID_PRODUIT },
        order: [["ID_STOCK", "ASC"]],
        transaction,
        lock: transaction.LOCK.UPDATE,
    })

    if (!existant) {
        return stocks.create(colonnesStock(ligne), { transaction })
    }

    const data = { QUANTITE: Number(existant.QUANTITE) + ligne.QUANTITE }
    if (stocks.rawAttributes.PRIX_UNITAIRE) data.PRIX_UNITAIRE = ligne.PRIX_UNITAIRE
    if (stocks.rawAttributes.PRIX_TOTALE) data.PRIX_TOTALE = ligne.PRIX_UNITAIRE * data.QUANTITE
    return existant.update(data, { transaction })
}

const reponseValidation = (res, errors) =>
    res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
        statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
        httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
        message: "Problème de validation des données",
        result: errors,
    })

const reponseErreur = (res, error) =>
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
        statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
        httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || "Erreur interne du serveur",
    })

/*
 * Créer des stocks à partir d'un panier
 * Body attendu :
 * { PRIX_TOTALE, PRODUITS: [{ ID_PRODUIT, QUANTITE, ... }] }
 * Tout est enregistré dans une transaction : si une ligne échoue,
 * rien n'est enregistré.
 */
const createstock = async (req, res) => {
    const transaction = await stocks.sequelize.transaction()
    try {
        const { errors, lignes, total } = await preparerPanier(req.body)
        if (errors) {
            await transaction.rollback()
            return reponseValidation(res, errors)
        }

        // Une ligne après l'autre (dans la transaction) : cumule ou crée
        const result = []
        for (const ligne of lignes) {
            result.push(await ajouterAuStock(ligne, transaction))
        }

        await transaction.commit()
        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Stock créé avec succès.",
            result: { data: result, PRIX_TOTALE: total },
        })
    } catch (error) {
        await transaction.rollback()
        reponseErreur(res, error)
    }
}

/*
 * Modifier un stock : PUT /admin/stock/update/:ID_STOCK
 * La première ligne du panier remplace la quantité du stock modifié ;
 * les lignes supplémentaires éventuelles sont cumulées au stock du produit
 * (ou créées si ce produit n'a pas encore de stock).
 */
const updatestock = async (req, res) => {
    const transaction = await stocks.sequelize.transaction()
    try {
        const { ID_STOCK } = req.params
        const stock = await stocks.findByPk(ID_STOCK, { transaction })
        if (!stock) {
            await transaction.rollback()
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Stock introuvable",
            })
        }

        const { errors, lignes, total } = await preparerPanier(req.body)
        if (errors) {
            await transaction.rollback()
            return reponseValidation(res, errors)
        }

        // Si le produit du stock fait partie du panier, c'est lui qu'on met à jour
        const index = Math.max(
            lignes.findIndex((l) => l.ID_PRODUIT === stock.ID_PRODUIT),
            0,
        )
        const [lignePrincipale] = lignes.splice(index, 1)

        await stock.update(colonnesStock(lignePrincipale), { transaction })
        for (const ligne of lignes) {
            await ajouterAuStock(ligne, transaction)
        }

        await transaction.commit()
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Stock modifié avec succès.",
            result: { PRIX_TOTALE: total },
        })
    } catch (error) {
        await transaction.rollback()
        reponseErreur(res, error)
    }
}

/**
 * Lister tous les stocks (avec pagination, tri, recherche)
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

        // Recherche globale : DESCRIPTION est une colonne du produit, pas du stock
        let whereCondition = {}
        if (search && search.trim()) {
            whereCondition = {
                [Op.or]: [{ "$produit.DESCRIPTION$": { [Op.substring]: search } }],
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
                        },
                    ],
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
        reponseErreur(res, error)
    }
}

const deleteItems = async (req, res) => {
   try {
      const { ids } = req.body
      const itemsIds = JSON.parse(ids)
      await stocks.destroy({
         where: {
            ID_STOCK: {
               [Op.in]: itemsIds,
            },
         },
      })
      res.status(RESPONSE_CODES.OK).json({
         statusCode: RESPONSE_CODES.OK,
         httpStatus: RESPONSE_STATUS.OK,
         message: "Les elements ont ete supprimer avec success",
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
    createstock,
    updatestock,
    findAllstock,
    deleteItems
}
const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")
const statut = require("./Statut")
const Clients = require("./Clients")
const Produits = require("./Produits")

const commande = sequelize.define(
    "commande",
    {
        ID_COMMANDE: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        ID_CLIENT: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        ID_PRODUIT: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        QUANTITE_COMMANDER: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        PRIX_TOTALE: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        DATE_COMMANDE: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false,
        },
        ID_STATUT: {
            type: DataTypes.TINYINT,
            allowNull: false,
        },

    },
    {
        freezeTableName: true,
        tableName: "commande",
        timestamps: false,
    },
)

commande.belongsTo(statut, { foreignKey: "ID_STATUT", as: "statut" })
commande.belongsTo(Clients, { foreignKey: "ID_CLIENT", as: "client" })
commande.belongsTo(Produits, { foreignKey: "ID_PRODUIT", as: "produit" })

module.exports = commande

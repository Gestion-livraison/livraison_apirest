const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")
const Produits = require("./Produits")

const Stock = sequelize.define(
    "Stock",
    {
        ID_STOCK: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        ID_PRODUIT: {
            type: DataTypes.INTEGER,
            allowNull: false,
            // field: "ID_PRODUITS", // nom réel de la colonne dans la table stock
        },
        QUANTITE: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        PRIX_TOTALE:{
            type: DataTypes.FLOAT,
            allowNull: false,
        }

    },
    {
        freezeTableName: true,
        tableName: "stock",
        timestamps: false,
    },
)
Stock.belongsTo(Produits,{as :'produit',foreignKey:"ID_PRODUIT"})
module.exports = Stock

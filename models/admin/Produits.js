const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")
const typeproduit = require("./Type_produits")

const Produits = sequelize.define(
    "Produits",
    {
        ID_PRODUITS: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        DESCRIPTION: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        ID_TYPE_PRODUITS: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        PRIX_UNITAIRE: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        LOGO_PATH:{
            type:DataTypes.STRING,
            allowNull:true
        }

    },
    {
        freezeTableName: true,
        tableName: "produits",
        timestamps: false,
    },
)
Produits.belongsTo(typeproduit, {
    as: 'typeproduit',
    foreignKey: 'ID_TYPE_PRODUITS'
})
module.exports = Produits

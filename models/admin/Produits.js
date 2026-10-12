const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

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
            type: DataTypes.float,
            allowNull: false,
        }

    },
    {
        freezeTableName: true,
        tableName: "produits",
        timestamps: false,
    },
)

module.exports = Produits

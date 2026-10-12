const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Stock = sequelize.define(
    "Stock",
    {
        ID_STOCK: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        ID_PRODUITS: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        QUANTITE: {
            type: DataTypes.float,
            allowNull: false,
        }

    },
    {
        freezeTableName: true,
        tableName: "stock",
        timestamps: false,
    },
)

module.exports = Stock

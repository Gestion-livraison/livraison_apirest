const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Clients = sequelize.define(
    "Clients",
    {
        ID_CLIENT: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        NOM: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        PRENOM: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        TELEPHONE: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
        EMAIL: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        ADRRESSE: {
            type: DataTypes.STRING(200),
            allowNull: false,
        },

    },
    {
        freezeTableName: true,
        tableName: "Clients",
        timestamps: false,
    },
)

module.exports = Clients

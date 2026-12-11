const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")
const Profils = require("./Profils")
const Employe = sequelize.define(
    "Employe",
    {
        ID_EMPLOYE: {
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
        IS_ACTIF: {
            type: DataTypes.TINYINT,
            allowNull: false,
        },

    },
    {
        freezeTableName: true,
        tableName: "employe",
        timestamps: false,
    },
)
Employe.belongsTo(Profils, {
    foreignKey: "ID_PROFIL",
    as: "profile",
})
module.exports = Employe

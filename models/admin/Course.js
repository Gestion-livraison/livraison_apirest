const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")
const Employe = require("./Employe")
const commande = require("./Commande")
const Course = sequelize.define(
    "Course",
    {
        ID_COURSE: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        ID_EMPLOYE: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        ID_COMMANDE: {
            type: DataTypes.INTEGER,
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
        tableName: "Course",
        timestamps: false,
    },
)
Course.belongsTo(Employe, { foreignKey: "ID_EMPLOYE", as: "employe" });
Course.belongsTo(commande, { foreignKey: "ID_COMMANDE", as: "commande" });

module.exports = Course

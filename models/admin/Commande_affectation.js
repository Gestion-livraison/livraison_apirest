const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")
const Employe = require("./Employe")
const commande = require("./Commande")
const Commande_affectation = sequelize.define(
    "Commande_affectation",
    {
        ID_AFFECTATION: {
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
        DATE_AFFECTATION: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        freezeTableName: true,
        tableName: "commande_affectation",
        timestamps: false,
    },
)
Commande_affectation.belongsTo(Employe, { foreignKey: "ID_EMPLOYE", as: "employe" });
Commande_affectation.belongsTo(commande, { foreignKey: "ID_COMMANDE", as: "commande" });

module.exports = Commande_affectation

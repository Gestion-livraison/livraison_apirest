const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Projet = sequelize.define(
   "projet",
   {
      ID_PROJET: {
         type: DataTypes.INTEGER,
         allowNull: false,
         primaryKey: true,
         autoIncrement: true,
      },
      TITRE: {
         type: DataTypes.STRING(50),
         allowNull: false,
      },
      DESCRIPTION: {
         type: DataTypes.TEXT,
         allowNull: false,
      },
      DATE_DEBUT: {
         type: DataTypes.DATE,
         allowNull: false,
      },
      DATE_FIN: {
         type: DataTypes.DATE,
         allowNull: false,
      },
      STATUT: {
         type: DataTypes.TINYINT,
         allowNull: false,
      },
      BUDGET: {
         type: DataTypes.DECIMAL,
         allowNull: false,
      },
      DATE_INSERTION: {
         type: DataTypes.DATE,
         defaultValue: DataTypes.NOW,
         allowNull: false,
      },
   },
   {
      freezeTableName: true,
      tableName: "projet",
      timestamps: false,
   },
)

module.exports = Projet

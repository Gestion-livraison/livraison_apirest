const { DataTypes } = require("sequelize")
const sequelize = require("../../utils/sequerize")

const Partenaire = sequelize.define(
   "partenaire",
   {
      ID_PARTENAIRE: {
         type: DataTypes.INTEGER,
         allowNull: false,
         primaryKey: true,
         autoIncrement: true,
      },
      NOM: {
         type: DataTypes.STRING(50),
         allowNull: false,
      },
      ADDRESSE: {
         type: DataTypes.STRING(100),
         allowNull: false,
      },
      EMAIL: {
         type: DataTypes.STRING(100),
         allowNull: false,
      },
      TELEPHONE: {
         type: DataTypes.STRING(20),
         allowNull: false,
      },
      PATH_PARTENAIRE: {
         type: DataTypes.STRING(250),
         allowNull: false,
      },
      STATUT:{
         type: DataTypes.TINYINT,
         allowNull: false,
      },
      DATE_CREATION: {
         type: DataTypes.DATE,
         allowNull: false,
         defaultValue: DataTypes.NOW,
      },
   },
   {
      freezeTableName: true,
      tableName: "partenaire",
      timestamps: false,
   },
)

module.exports = Partenaire

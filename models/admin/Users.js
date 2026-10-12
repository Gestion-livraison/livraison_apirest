const { DataTypes } = require('sequelize');
const sequelize = require('../../utils/sequerize');
const profiles = require('./Profils');
const clients = require('./Clients');
const employe = require('./Employe');


const utilisateur = sequelize.define("utilisateur", {
    USER_ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
    },
    USER_NAME: {
        type: DataTypes.STRING(30),
        allowNull: false
    },
    PASSWORD: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    TELEPHONE: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    ID_CLIENT: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    ID_EMPLOYE: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    PROFIL_ID: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    STATUT: {
        type: DataTypes.TINYINT(4),
        allowNull: false
    }
}, {
    freezeTableName: true,
    tableName: 'users',
    timestamps: false
})
utilisateur.belongsTo(profiles, {
    as: 'profile',
    foreignKey: 'PROFIL_ID'
})
utilisateur.belongsTo(employe, {
    as: 'employe',
    foreignKey: 'ID_EMPLOYE'
})
utilisateur.belongsTo(clients, {
    as: 'client',
    foreignKey: 'ID_CLIENT'
})

module.exports = utilisateur
const randomBytes = require('randombytes');
const { query } = require('./db');
const moment = require('moment')

const getReferenceCode = async (id = '') => {
          var CODE_REFERENCE = randomBytes(3).toString('hex').toUpperCase()
          CODE_REFERENCE = `${moment().get("hours")}${id}${moment().get("minutes")}${moment().get("seconds")}`
          // var alreadyExists = true
          // while (alreadyExists) {
          //           alreadyExists = (await query('SELECT ID_HISTORIQUE FROM historiques WHERE CODE_REFERENCE = ?', [CODE_REFERENCE]))[0] ? true : false
          //           CODE_REFERENCE = randomBytes(6).toString('hex').toUpperCase()
          // }
          return CODE_REFERENCE
}
module.exports = getReferenceCode
const mysql=require("mysql2");
require('dotenv').config();



const pool = mysql
  .createPool({
    host: process.env.MYSQLDB_HOST,
    user: process.env.MYSQLDB_USER,
    password: process.env.MYSQLDB_PASSWORD,
    database: process.env.MYSQLDB_DATABASE,
  })
  .promise();

  

module.exports = pool;
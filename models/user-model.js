const pool = require("../utilities/mysql-database");

class Usermodel {
  static insertUser = async (
    firstName,
    lastName,
    password,
    username,
    email
  ) => {
    console.log( firstName,
    lastName,
    password,
    username,
    email);
    
    const [result] = await pool.query(
      `insert into users (FirstName,LastName,Password,UserName,Email) values(?,?,?,?,?)`,
      [firstName, lastName, password, username, email]
    );
    return result;
  };

  static getUserByUserName = async (username) => {
    const [result] = await pool.query(`select * from users where UserName=?`, [
      username,
    ]);
    return result[0];
  };
}

module.exports = Usermodel;

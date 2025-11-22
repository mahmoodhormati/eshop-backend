const pool = require("../utilities/mysql-database");

class RefreshToken {

  // ساخت یا آپدیت رفرش توکن
  static create = async ({ user_id, refresh_token, access_token }) => {

    console.log(user_id, refresh_token, access_token);
    
    // آیا برای این کاربر رکورد وجود دارد؟
    const existing = await this.findByUserId(user_id);

    if (!existing) {
      // ایجاد رکورد جدید
      await pool.query(
        "INSERT INTO refresh_tokens (user_id, refresh_token, access_token) VALUES (?, ?, ?)",
        [user_id, refresh_token, access_token]
      );
    } else {
      // آپدیت رکورد موجود
      await pool.query(
        "UPDATE refresh_tokens SET refresh_token = ?, access_token = ? WHERE user_id = ?",
        [refresh_token, access_token, user_id]
      );
    }
  };

  // یافتن رفرش‌توکن
  static find = async (refreshToken) => {
    const [rows] = await pool.query(
      "SELECT * FROM refresh_tokens WHERE refresh_token = ?",
      [refreshToken]
    );
    return rows[0] || null;
  };

  // پیدا کردن بر اساس user_id
  static findByUserId = async (id) => {
    const [rows] = await pool.query(
      "SELECT * FROM refresh_tokens WHERE user_id = ?",
      [id]
    );
    return rows[0] || null;
  };

  // آپدیت توکن (فقط access token)
  static update = async (oldrefreshToken, data) => {
    const { access_token,refresh_token } = data;

    await pool.query(
      "UPDATE refresh_tokens SET access_token = ?,refresh_token=? WHERE refresh_token = ?",
      [access_token,refresh_token, oldrefreshToken]
    );
  };

  // حذف رفرش توکن
  static delete = async (refreshToken) => {
    await pool.query(
      "DELETE FROM refresh_tokens WHERE refresh_token = ?",
      [refreshToken]
    );
  };
}

module.exports = RefreshToken;

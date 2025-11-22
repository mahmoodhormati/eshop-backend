const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const RefreshToken = require("../models/token-creator-model");
require("dotenv").config();

const ACCESS_TOKEN_SECRET =
  process.env.ACCESS_TOKEN_SECRET || "your_access_secret_key";

const ACCESS_TOKEN_EXPIRES_IN = "12h"; // دستوری شما
const REFRESH_TOKEN_LENGTH = 8;

// ساخت رفرش‌توکن کوتاه
function generateShortRefreshToken() {
  return crypto
    .randomBytes(6)
    .toString("base64")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, REFRESH_TOKEN_LENGTH);
}

// ساخت توکن‌ها
const generateTokens = async (payload) => {
  console.log(payload);
  
  const token = jwt.sign(payload, ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });

  const refresh = generateShortRefreshToken(); // 8 کاراکتر

  // ذخیره در دیتابیس
  await RefreshToken.create({
    user_id: payload.id,
    refresh_token: refresh,
    access_token: token,
  });

  return { token, refresh };
};

// چک کردن توکن
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, ACCESS_TOKEN_SECRET);
  } catch {
    return null;
  }
};

// رفرش کردن توکن
const refreshAccessToken = async (refreshToken, oldAccessToken) => {
  if (!refreshToken || !oldAccessToken) return null;

  const tokenRecord = await RefreshToken.find(refreshToken);
  if (!tokenRecord) return null;

  // باید access قدیمی هم چک شود
  if (tokenRecord.access_token !== oldAccessToken) return null;

  // ساخت access جدید
  const newAccessToken = jwt.sign(
    { id: tokenRecord.user_id },
    ACCESS_TOKEN_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
  );
  // ساخت رفرش توکن جدید
  const newRefreshtoken=generateShortRefreshToken()

  // آپدیت دیتابیس
  await RefreshToken.update(refreshToken, {
    access_token: newAccessToken,
    refresh_token:newRefreshtoken
  });

  return { token: newAccessToken,refresh:newRefreshtoken };
};

// حذف رفرش توکن
const revokeRefreshToken = async (refreshToken) => {
  await RefreshToken.delete(refreshToken);
};

module.exports = {
  generateTokens,
  verifyAccessToken,
  refreshAccessToken,
  revokeRefreshToken,
};

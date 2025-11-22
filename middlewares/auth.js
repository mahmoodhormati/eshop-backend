const { verifyAccessToken } = require("../utilities/token-service"); 
// مسیر را مطابق پروژه خودت تنظیم کن

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // اگر توکن ارسال نشده باشد
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "توکن ارسال نشده است" });
  }

  const token = authHeader.split(" ")[1];
  const decoded = verifyAccessToken(token);

  if (!decoded) {
    return res.status(401).json({ message: "توکن معتبر نیست یا منقضی شده است" });
  }

  // ذخیره اطلاعات کاربر برای Route بعدی
 

  next(); // ادامه اجرای Route
};

module.exports = authMiddleware;

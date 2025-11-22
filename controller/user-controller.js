const Usermodel = require("../models/user-model");
const joi = require("joi");
const _ = require("lodash");
const bcrypt = require("bcrypt");
const {
  generateTokens,
  refreshAccessToken,
} = require("../utilities/token-service");
const RefreshToken = require("../models/token-creator-model");
const ResponseModel = require("../models/response-model");

// -------------------- REGISTER --------------------
const register = async (req, res) => {
  try {
    const schema = joi.object({
      firstName: joi.string().min(3).max(50).required(),
      lastName: joi.string().min(3).max(50).required(),
      password: joi.string().min(5).max(50).required(),
      username: joi
        .string()
        .pattern(/^09\d{9}$/)
        .required(),
      email: joi.string().email().required(),
    });

    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json(ResponseModel.error(error.message));
    }

    const existUser = await Usermodel.getUserByUserName(req.body.username);
    if (existUser) {
      return res.status(400).json(ResponseModel.error("User Already Exists"));
    }

    const hashed = await bcrypt.hash(req.body.password, 10);

    await Usermodel.insertUser(
      req.body.firstName,
      req.body.lastName,
      hashed,
      req.body.username,
      req.body.email
    );

    const newUser = await Usermodel.getUserByUserName(req.body.username);

    return res.json(
      ResponseModel.success(
        _.pick(newUser, ["Id", "FirstName", "LastName", "UserName"]),
        "User Registered Successfully"
      )
    );
  } catch (err) {
    return res.status(500).json(ResponseModel.error("Server Error", err));
  }
};

// -------------------- LOGIN --------------------
const login = async (req, res) => {
  console.log(req.body);
  
  try {
    const schema = joi.object({
      username: joi
        .string()
        .pattern(/^09\d{9}$/)
        .required(),
      password: joi.string().min(5).max(50).required(),
    });

    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json(ResponseModel.error(error.message));
    }

    const user = await Usermodel.getUserByUserName(req.body.username);
    if (!user) {
      return res
        .status(400)
        .json(ResponseModel.error("Invalid username or password"));
    }

    const validpass = await bcrypt.compare(req.body.password, user.Password);
    if (!validpass) {
      return res
        .status(400)
        .json(ResponseModel.error("Invalid username or password"));
    }

    const token = await generateTokens({ id: user.Id });
    console.log(token);
    
    await RefreshToken.create( user.Id,token.refresh,token.token);

    return res.json(ResponseModel.success(token, "Login Successful"));
  } catch (err) {
    return res.status(500).json(ResponseModel.error("Server Error", err));
  }
};

const refreshToken = async (req, res) => {
  const newtoken = await refreshAccessToken(req.body.refresh, req.body.token);

  if (newtoken) {
    return res
      .status(200)
      .json(ResponseModel.success(newtoken, "Refresh token Responsed"));
  }
};

module.exports = { register, login, refreshToken };

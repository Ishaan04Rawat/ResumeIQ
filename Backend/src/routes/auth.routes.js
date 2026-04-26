const { Router } = require('express')
const authController = require("../controllers/auth.controller")
const authMiddleware = require("../middlewares/auth.middleware")

const authRouter = Router()

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access Public
 */
authRouter.post("/register", authController.registerUserController)


/**
 * @route POST /api/auth/login
 * @description login user with email and password
 * @access Public
 */
authRouter.post("/login", authController.loginUserController)


/**
 * @route GET /api/auth/logout
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
authRouter.get("/logout", authController.logoutUserController)


/**
 * @route GET /api/auth/get-me
 * @description get the current logged in user details
 * @access private
 */
authRouter.get("/get-me", authMiddleware.authUser, authController.getMeController)

/**
 * @route PUT /api/auth/profile
 * @description update current user profile
 * @access private
 */
authRouter.put("/profile", authMiddleware.authUser, authController.updateProfileController)

/**
 * @route PUT /api/auth/change-password
 * @description change current user password
 * @access private
 */
authRouter.put("/change-password", authMiddleware.authUser, authController.changePasswordController)


module.exports = authRouter
import { Router} from 'express';
import { registerUser,verifyEmail, login, getMe, refreshToken,logout,logoutAll} from '../controllers/auth.controller.js';

const authRouter = Router();


authRouter.post('/register',registerUser)
authRouter.post('/verify-email',verifyEmail)
authRouter.get('/get-me',getMe)
authRouter.post('/refresh-token',refreshToken)
authRouter.post('/logout',logout)
authRouter.post('/logoutAll',logoutAll)
authRouter.post('/login',login)

export default authRouter;
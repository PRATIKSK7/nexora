import { Router } from 'express';
import { login } from '../controllers/auth.controller';
import { createUser } from '../controllers/user.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.post('/login', login);
router.post('/register', authenticate, authorize(['ADMIN']), createUser);

export default router;

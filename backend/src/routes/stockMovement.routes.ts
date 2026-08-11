import { Router } from 'express';
import { getAllStockMovements } from '../controllers/product.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize(['ADMIN', 'WAREHOUSE', 'SALES', 'ACCOUNTS']), getAllStockMovements);

export default router;

import { Router } from 'express';
import { 
  createProduct, 
  getProducts, 
  updateProduct, 
  getStockMovements,
  createStockMovement,
  getProductStats,
  getProductById
} from '../controllers/product.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/stats', authorize(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']), getProductStats);
router.post('/', authorize(['ADMIN', 'WAREHOUSE']), createProduct);
router.get('/', authorize(['ADMIN', 'SALES', 'WAREHOUSE']), getProducts);
router.get('/:id', authorize(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']), getProductById);
router.put('/:id', authorize(['ADMIN', 'WAREHOUSE']), updateProduct);
router.get('/:id/movements', authorize(['ADMIN', 'WAREHOUSE', 'SALES', 'ACCOUNTS']), getStockMovements);
router.post('/:id/stock-movements', authorize(['ADMIN', 'WAREHOUSE']), createStockMovement);

export default router;

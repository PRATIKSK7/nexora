import { Router } from 'express';
import { 
  createProduct, 
  getProducts, 
  updateProduct, 
  getStockMovements,
  createStockMovement 
} from '../controllers/product.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', authorize(['ADMIN', 'WAREHOUSE']), createProduct);
router.get('/', authorize(['ADMIN', 'SALES', 'WAREHOUSE']), getProducts);
router.put('/:id', authorize(['ADMIN', 'WAREHOUSE']), updateProduct);
router.get('/:id/movements', authorize(['ADMIN', 'WAREHOUSE']), getStockMovements);
router.post('/:id/stock-movements', authorize(['ADMIN', 'WAREHOUSE']), createStockMovement);

export default router;

import { Router } from 'express';
import { 
  createChallan, 
  getChallans,
  getChallanById,
  confirmChallan,
  cancelChallan 
} from '../controllers/challan.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', authorize(['ADMIN', 'SALES']), createChallan);
router.get('/', authorize(['ADMIN', 'SALES', 'ACCOUNTS']), getChallans);
router.get('/:id', authorize(['ADMIN', 'SALES', 'ACCOUNTS']), getChallanById);
router.put('/:id/confirm', authorize(['ADMIN', 'SALES']), confirmChallan);
router.put('/:id/cancel', authorize(['ADMIN', 'SALES']), cancelChallan);

export default router;

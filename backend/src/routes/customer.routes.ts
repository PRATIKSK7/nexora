import { Router } from 'express';
import { 
  createCustomer, 
  getCustomers, 
  getCustomerById, 
  updateCustomer, 
  addFollowUp 
} from '../controllers/customer.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

// All customer routes require authentication
router.use(authenticate);

router.post('/', authorize(['ADMIN', 'SALES']), createCustomer);
router.get('/', authorize(['ADMIN', 'SALES', 'ACCOUNTS']), getCustomers);
router.get('/:id', authorize(['ADMIN', 'SALES', 'ACCOUNTS']), getCustomerById);
router.put('/:id', authorize(['ADMIN', 'SALES']), updateCustomer);
router.post('/:id/follow-up', authorize(['ADMIN', 'SALES']), addFollowUp);

export default router;

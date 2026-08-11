import { Request, Response, NextFunction } from 'express';
import prisma from '../db';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createChallan = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { customerId, items, status } = req.body;
    const userId = req.user?.userId || 1;

    // Generate unique challan number
    const count = await prisma.challan.count();
    const challanNumber = `CHL-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    let totalQuantity = 0;
    
    // Fetch product details to store snapshot and check stock if confirming directly
    const productIds = items.map((i: any) => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
    
    const productMap = new Map();
    products.forEach(p => productMap.set(p.id, p));

    const challanItemsData = items.map((item: any) => {
      const product = productMap.get(item.productId);
      if (!product) throw new Error(`Product ID ${item.productId} not found`);
      
      totalQuantity += item.quantity;

      return {
        productId: product.id,
        productNameSnapshot: product.name,
        productSkuSnapshot: product.sku,
        unitPriceSnapshot: product.unitPrice,
        quantity: item.quantity,
      };
    });

    // If status is Confirmed right at creation, we need a transaction
    if (status === 'Confirmed' || status === 'CONFIRMED') {
      const result = await prisma.$transaction(async (tx) => {
        // 1. Create challan
        const challan = await tx.challan.create({
          data: {
            challanNumber,
            customerId,
            totalQuantity,
            status: 'CONFIRMED',
            createdBy: userId,
            items: { create: challanItemsData }
          },
          include: { items: true }
        });

        // 2. Deduct stock safely
        for (const item of challanItemsData) {
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (!prod || prod.currentStock < item.quantity) {
            throw new Error(`Insufficient stock for product ${item.productNameSnapshot}`);
          }
          
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: prod.currentStock - item.quantity }
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              quantityChanged: item.quantity,
              movementType: 'OUT',
              reason: `Sales Challan ${challan.challanNumber}`,
              createdBy: userId
            }
          });
        }
        return challan;
      });

      res.status(201).json(result);
    } else {
      // Just save as Draft
      const challan = await prisma.challan.create({
        data: {
          challanNumber,
          customerId,
          totalQuantity,
          status: 'DRAFT',
          createdBy: userId,
          items: { create: challanItemsData }
        },
        include: { items: true }
      });
      res.status(201).json(challan);
    }
  } catch (error: any) {
    next(error);
  }
};

export const getChallans = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';

    const status = req.query.status as string;

    const skip = (page - 1) * limit;
    
    const where: any = {};
    if (search) {
      where.OR = [
        { challanNumber: { contains: search, mode: 'insensitive' as any } },
        { customer: { name: { contains: search, mode: 'insensitive' as any } } }
      ];
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }

    const [challans, total] = await Promise.all([
      prisma.challan.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { items: true, customer: true, user: { select: { name: true, email: true } } }
      }),
      prisma.challan.count({ where }),
    ]);

    res.status(200).json({
      data: challans,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

export const getChallanById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const challan = await prisma.challan.findUnique({
      where: { id: parseInt(id as string) },
      include: { items: true, customer: true, user: { select: { name: true, email: true } } }
    });

    if (!challan) {
      res.status(404).json({ error: 'Challan not found' });
      return;
    }

    res.status(200).json(challan);
  } catch (error) {
    next(error);
  }
};

export const confirmChallan = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId || 1;

    const result = await prisma.$transaction(async (tx) => {
      const challan = await tx.challan.findUnique({ 
        where: { id: parseInt(id as string) },
        include: { items: true }
      });

      if (!challan) throw new Error('Challan not found');
      if (challan.status !== 'DRAFT') throw new Error('Only Draft challans can be confirmed');

      // Deduct stock
      for (const item of challan.items) {
        const prod = await tx.product.findUnique({ where: { id: item.productId } });
        if (!prod || prod.currentStock < item.quantity) {
          throw new Error(`Insufficient stock for product ${item.productNameSnapshot}`);
        }
        
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: prod.currentStock - item.quantity }
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantityChanged: item.quantity,
            movementType: 'OUT',
            reason: `Sales Challan ${challan.challanNumber}`,
            createdBy: userId
          }
        });
      }

      // Update status
      return await tx.challan.update({
        where: { id: parseInt(id as string) },
        data: { status: 'CONFIRMED' },
        include: { items: true }
      });
    });

    res.status(200).json(result);
  } catch (error: any) {
    next(error);
  }
};

export const cancelChallan = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId || 1;

    const result = await prisma.$transaction(async (tx) => {
      const challan = await tx.challan.findUnique({ 
        where: { id: parseInt(id as string) },
        include: { items: true }
      });

      if (!challan) throw new Error('Challan not found');
      if (challan.status === 'CANCELLED') throw new Error('Challan is already cancelled');

      if (challan.status === 'CONFIRMED') {
        // Restore stock
        for (const item of challan.items) {
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (!prod) throw new Error(`Product ${item.productNameSnapshot} not found for restoration`);
          
          await tx.product.update({
            where: { id: item.productId },
            data: { currentStock: prod.currentStock + item.quantity }
          });

          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              quantityChanged: item.quantity,
              movementType: 'IN',
              reason: `Cancellation of Sales Challan ${challan.challanNumber}`,
              createdBy: userId
            }
          });
        }
      }

      // Update status
      return await tx.challan.update({
        where: { id: parseInt(id as string) },
        data: { status: 'CANCELLED' },
        include: { items: true }
      });
    });

    res.status(200).json(result);
  } catch (error: any) {
    next(error);
  }
};

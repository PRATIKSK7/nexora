import { Request, Response, NextFunction } from 'express';
import prisma from '../db';
import { AuthRequest } from '../middlewares/auth.middleware';

// Create a new product
export const createProduct = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, sku, category, unitPrice, currentStock, minStockAlert, location } = req.body;
    
    let product;

    if (currentStock > 0) {
      product = await prisma.$transaction(async (tx) => {
        const prod = await tx.product.create({
          data: { name, sku, category, unitPrice, currentStock, minStockAlert, location }
        });
        
        await tx.stockMovement.create({
          data: {
            productId: prod.id,
            quantityChanged: prod.currentStock,
            movementType: 'IN',
            reason: 'Opening stock',
            createdBy: req.user?.userId || 1,
          }
        });
        
        return prod;
      });
    } else {
      product = await prisma.product.create({
        data: { name, sku, category, unitPrice, currentStock, minStockAlert, location }
      });
    }

    res.status(201).json(product);
  } catch (error: any) {
    next(error);
  }
};

// Get products with pagination, search, and low stock filtering
export const getProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const lowStock = req.query.lowStock === 'true';

    const skip = (page - 1) * limit;

    const where: any = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as any } },
            { sku: { contains: search, mode: 'insensitive' as any } },
            { category: { contains: search, mode: 'insensitive' as any } },
            { location: { contains: search, mode: 'insensitive' as any } },
          ],
        }
      : {};

    const category = req.query.category as string;
    if (category && category !== 'ALL') {
      where.category = category;
    }

    const stockStatus = req.query.stockStatus as string;

    let products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    if (stockStatus === 'OUT_OF_STOCK') {
      products = products.filter(p => p.currentStock === 0);
    } else if (stockStatus === 'LOW_STOCK') {
      products = products.filter(p => p.currentStock > 0 && p.currentStock <= p.minStockAlert);
    } else if (stockStatus === 'IN_STOCK') {
      products = products.filter(p => p.currentStock > p.minStockAlert);
    } else if (lowStock) {
      products = products.filter(p => p.currentStock <= p.minStockAlert);
    }

    const total = products.length;
    const paginatedProducts = products.slice(skip, skip + limit);

    res.status(200).json({
      data: paginatedProducts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update product metadata (strictly disallows stock modification)
export const updateProduct = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, sku, category, unitPrice, minStockAlert, location } = req.body;
    
    const existing = await prisma.product.findUnique({ where: { id: parseInt(id as string) } });
    if (!existing) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const product = await prisma.product.update({
      where: { id: parseInt(id as string) },
      data: { name, sku, category, unitPrice, minStockAlert, location },
    });

    res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

// Get stock movements for a product
export const getStockMovements = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const movements = await prisma.stockMovement.findMany({
      where: { productId: parseInt(id as string) },
      orderBy: { timestamp: 'desc' },
      include: {
        user: {
          select: { name: true, role: true }
        }
      }
    });
    res.status(200).json(movements);
  } catch (error) {
    next(error);
  }
};

// Create a stock movement (dedicated Stock IN / Stock OUT endpoint)
export const createStockMovement = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { quantityChanged, movementType, reason } = req.body;
    const userId = req.user?.userId || 1;

    if (!quantityChanged || quantityChanged <= 0) {
      res.status(400).json({ error: 'quantityChanged must be a positive number.' });
      return;
    }
    if (!['IN', 'OUT'].includes(movementType)) {
      res.status(400).json({ error: 'movementType must be IN or OUT.' });
      return;
    }
    if (!reason || reason.trim().length === 0) {
      res.status(400).json({ error: 'reason is required.' });
      return;
    }

    const product = await prisma.product.findUnique({ where: { id: parseInt(id as string) } });
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const newStock = movementType === 'IN'
      ? product.currentStock + quantityChanged
      : product.currentStock - quantityChanged;

    if (newStock < 0) {
      res.status(400).json({ error: `Insufficient stock. Current: ${product.currentStock}, Requested OUT: ${quantityChanged}` });
      return;
    }

    const [movement] = await prisma.$transaction([
      prisma.stockMovement.create({
        data: {
          productId: parseInt(id as string),
          quantityChanged,
          movementType,
          reason,
          createdBy: userId,
        }
      }),
      prisma.product.update({
        where: { id: parseInt(id as string) },
        data: { currentStock: newStock },
      }),
    ]);

    res.status(201).json(movement);
  } catch (error) {
    next(error);
  }
};

export const getProductStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const products = await prisma.product.findMany();
    let totalStock = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;
    const lowStockProducts: any[] = [];

    products.forEach(p => {
      totalStock += p.currentStock;
      if (p.currentStock === 0) outOfStockCount++;
      else if (p.currentStock <= p.minStockAlert) {
        lowStockCount++;
        lowStockProducts.push(p);
      }
    });

    res.status(200).json({
      totalProducts: products.length,
      totalStock,
      lowStock: lowStockCount,
      outOfStock: outOfStockCount,
      lowStockProducts
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id: parseInt(id as string) }
    });
    
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    
    res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

export const getAllStockMovements = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const movements = await prisma.stockMovement.findMany({
      orderBy: { timestamp: 'desc' },
      take: 50,
      include: {
        product: {
          select: { name: true, sku: true }
        },
        user: {
          select: { name: true, role: true }
        }
      }
    });
    res.status(200).json(movements);
  } catch (error) {
    next(error);
  }
};

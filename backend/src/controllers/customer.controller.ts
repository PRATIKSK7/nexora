import { Request, Response, NextFunction } from 'express';
import prisma from '../db';
import { AuthRequest } from '../middlewares/auth.middleware';

// Create a new customer
export const createCustomer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { notes, ...restBody } = req.body;
    const data = { ...restBody, createdBy: req.user?.userId || 1 };
    
    if (data.followUpDate) {
      data.followUpDate = new Date(data.followUpDate).toISOString();
    } else if (data.followUpDate === '') {
      data.followUpDate = null;
    }

    const customer = await prisma.customer.create({
      data: {
        ...data,
        followUps: notes ? {
          create: {
            notes,
            createdBy: req.user?.userId || 1
          }
        } : undefined
      },
    });
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
};

// Get customers with pagination and search
export const getCustomers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';

    const skip = (page - 1) * limit;

    const status = req.query.status as string;
    const customerType = req.query.customerType as string;

    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' as any } },
        { mobile: { contains: search } },
        { email: { contains: search, mode: 'insensitive' as any } },
        { businessName: { contains: search, mode: 'insensitive' as any } },
        { gstNumber: { contains: search, mode: 'insensitive' as any } },
      ];
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (customerType && customerType !== 'ALL') {
      where.customerType = customerType;
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.customer.count({ where }),
    ]);

    res.status(200).json({
      data: customers,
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

// Get single customer
export const getCustomerById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findUnique({
      where: { id: parseInt(id as string) },
      include: {
        followUps: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!customer) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }

    res.status(200).json(customer);
  } catch (error) {
    next(error);
  }
};

// Update customer
export const updateCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { notes, ...restBody } = req.body;
    const data = { ...restBody };
    
    if (data.followUpDate) {
      data.followUpDate = new Date(data.followUpDate).toISOString();
    } else if (data.followUpDate === '') {
      data.followUpDate = null;
    }

    const customer = await prisma.customer.update({
      where: { id: parseInt(id as string) },
      data: {
        ...data,
        followUps: notes ? {
          create: {
            notes,
            createdBy: (req as any).user?.userId || 1
          }
        } : undefined
      },
    });

    res.status(200).json(customer);
  } catch (error) {
    next(error);
  }
};

// Add follow-up note (creates CustomerFollowup record)
export const addFollowUp = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { followUpDate, notes } = req.body;
    const userId = req.user?.userId || 1;
    
    const existing = await prisma.customer.findUnique({ where: { id: parseInt(id as string) } });
    if (!existing) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      if (followUpDate) {
        await tx.customer.update({
          where: { id: parseInt(id as string) },
          data: { followUpDate: new Date(followUpDate) },
        });
      }
      return await tx.customerFollowup.create({
        data: {
          customerId: parseInt(id as string),
          notes,
          createdBy: userId,
        }
      });
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

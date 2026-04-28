/**
 * Inventory Controllers - DemandNote, IssueNote, StockLedger
 */

import { Request, Response } from 'express';
import { Types } from 'mongoose';
import DemandNote from './demandNote.model';
import IssueNote from './issueNote.model';
import StockLedger from './stockLedger.model';
import OfficerProfile from '../orgUnit/officerProfile.model';
import { DemandNoteWorkflowService } from './demandNote.service';
import { AuthorizationError, NotFoundError, ValidationError } from '../../utils/errors';
import { logger } from '../../config/logger';
import { qDate, qString } from '../../utils/query';

// ==================== DemandNote Controllers ====================

export const createDemandNote = async (req: Request, res: Response) => {
  const userId = (req as any).user?.userId;
  const { fiscalYear, items, purpose, priority, remarks } = req.body;

  // Get requesting officer profile (userId is the OfficerProfile._id from JWT)
  const officer = await OfficerProfile.findById(userId).populate('orgUnit');

  if (!officer) {
    throw new AuthorizationError('User does not have an officer profile');
  }

  const demand = await DemandNote.create({
    fiscalYear,
    requestingOfficer: officer._id,
    requestingOrgUnit: officer.orgUnit,
    items,
    purpose,
    priority,
    status: 'draft',
    remarks,
  });

  await demand.populate([
    { path: 'requestingOfficer', select: 'name rank employeeId' },
    { path: 'requestingOrgUnit', select: 'name code type' },
  ]);

  logger.info({ demandId: demand._id, demandNumber: demand.demandNumber }, 'Demand note created');

  res.status(201).json({
    success: true,
    data: demand,
  });
};

export const getDemandNotes = async (req: Request, res: Response) => {
  const status = qString(req.query.status);
  const fiscalYear = qString(req.query.fiscalYear);
  const priority = qString(req.query.priority);
  const orgUnitRaw = qString(req.query.orgUnit);
  const page = Number(qString(req.query.page) ?? '1');
  const limit = Number(qString(req.query.limit) ?? '20');

  if (orgUnitRaw && !Types.ObjectId.isValid(orgUnitRaw)) {
    throw new ValidationError('Invalid orgUnit');
  }

  const filter: any = {};
  if (status) filter.status = status;
  if (fiscalYear) filter.fiscalYear = fiscalYear;
  if (priority) filter.priority = priority;
  if (orgUnitRaw) filter.requestingOrgUnit = new Types.ObjectId(orgUnitRaw);

  const skip = (Number(page) - 1) * Number(limit);

  const [demands, total] = await Promise.all([
    DemandNote.find(filter)
      .populate('requestingOfficer', 'name rank employeeId')
      .populate('requestingOrgUnit', 'name code')
      .populate('approvingOfficer', 'name rank')
      .populate('issuingOfficer', 'name rank')
      .populate('receivingOfficer', 'name rank')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    DemandNote.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: demands,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  });
};

export const getDemandNote = async (req: Request, res: Response) => {
  const { id } = req.params;

  const demand = await DemandNote.findById(id)
    .populate('requestingOfficer')
    .populate('requestingOrgUnit')
    .populate('approvingOfficer')
    .populate('issuingOfficer')
    .populate('receivingOfficer')
    .populate('issueNote')
    .populate({
      path: 'statusHistory.changedBy',
      select: 'email',
    });

  if (!demand) {
    throw new NotFoundError('Demand note not found');
  }

  res.json({
    success: true,
    data: demand,
  });
};

export const updateDemandNote = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { items, purpose, priority, remarks } = req.body;

  const demand = await DemandNote.findById(id);

  if (!demand) {
    throw new NotFoundError('Demand note not found');
  }

  if (demand.status !== 'draft') {
    throw new ValidationError('Can only update demand notes in draft status');
  }

  if (items) demand.items = items;
  if (purpose) demand.purpose = purpose;
  if (priority) demand.priority = priority;
  if (remarks !== undefined) demand.remarks = remarks;

  await demand.save();

  res.json({
    success: true,
    data: demand,
  });
};

export const submitDemandNote = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user?.userId;
  const { remarks } = req.body;

  const demand = await DemandNoteWorkflowService.submitDemand(id, userId, remarks);

  res.json({
    success: true,
    data: demand,
    message: 'Demand note submitted successfully',
  });
};

export const approveDemandNote = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user?.userId;
  const { items, remarks } = req.body;

  const demand = await DemandNoteWorkflowService.approveDemand(id, userId, items, remarks);

  res.json({
    success: true,
    data: demand,
    message: 'Demand note approved successfully',
  });
};

export const rejectDemandNote = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user?.userId;
  const { rejectionReason } = req.body;

  const demand = await DemandNoteWorkflowService.rejectDemand(id, userId, rejectionReason);

  res.json({
    success: true,
    data: demand,
    message: 'Demand note rejected',
  });
};

export const issueDemandNote = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user?.userId;
  const { items, issuingOrgUnit, remarks } = req.body;

  const result = await DemandNoteWorkflowService.issueDemand(
    id,
    userId,
    issuingOrgUnit,
    items,
    remarks
  );

  res.json({
    success: true,
    data: result,
    message: 'Stock issued successfully',
  });
};

export const receiveDemandNote = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user?.userId;
  const { remarks, receiverSignature } = req.body;

  const demand = await DemandNoteWorkflowService.receiveDemand(
    id,
    userId,
    remarks,
    receiverSignature
  );

  res.json({
    success: true,
    data: demand,
    message: 'Stock received successfully',
  });
};

export const cancelDemandNote = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = (req as any).user?.userId;
  const { reason } = req.body;

  const demand = await DemandNoteWorkflowService.cancelDemand(id, userId, reason);

  res.json({
    success: true,
    data: demand,
    message: 'Demand note cancelled',
  });
};

// ==================== IssueNote Controllers ====================

export const getIssueNotes = async (req: Request, res: Response) => {
  const { status, fiscalYear, page = 1, limit = 20 } = req.query;

  const filter: any = {};
  if (status) filter.status = status;
  if (fiscalYear) filter.fiscalYear = fiscalYear;

  const skip = (Number(page) - 1) * Number(limit);

  const [issueNotes, total] = await Promise.all([
    IssueNote.find(filter)
      .populate('demandNote', 'demandNumber purpose')
      .populate('issuingOrgUnit', 'name code')
      .populate('receivingOrgUnit', 'name code')
      .populate('issuingOfficer', 'name rank')
      .populate('receivingOfficer', 'name rank')
      .sort({ issueDate: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    IssueNote.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: issueNotes,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  });
};

export const getIssueNote = async (req: Request, res: Response) => {
  const { id } = req.params;

  const issueNote = await IssueNote.findById(id)
    .populate('demandNote')
    .populate('issuingOrgUnit')
    .populate('receivingOrgUnit')
    .populate('issuingOfficer')
    .populate('receivingOfficer');

  if (!issueNote) {
    throw new NotFoundError('Issue note not found');
  }

  res.json({
    success: true,
    data: issueNote,
  });
};

// ==================== StockLedger Controllers ====================

export const getStockLedger = async (req: Request, res: Response) => {
  const itemCodeRaw = qString(req.query.itemCode);
  const orgUnitRaw = qString(req.query.orgUnit);
  const fiscalYear = qString(req.query.fiscalYear);
  const transactionType = qString(req.query.transactionType);
  const startDate = qDate(req.query.startDate);
  const endDate = qDate(req.query.endDate);
  const page = Number(qString(req.query.page) ?? '1');
  const limit = Number(qString(req.query.limit) ?? '20');

  if (qString(req.query.startDate) && !startDate) {
    throw new ValidationError('Invalid startDate');
  }
  if (qString(req.query.endDate) && !endDate) {
    throw new ValidationError('Invalid endDate');
  }
  if (orgUnitRaw && !Types.ObjectId.isValid(orgUnitRaw)) {
    throw new ValidationError('Invalid orgUnit');
  }

  const filter: any = {};
  if (itemCodeRaw) filter.itemCode = itemCodeRaw.toUpperCase();
  if (orgUnitRaw) filter.orgUnit = new Types.ObjectId(orgUnitRaw);
  if (fiscalYear) filter.fiscalYear = fiscalYear;
  if (transactionType) filter.transactionType = transactionType;
  if (startDate || endDate) {
    filter.transactionDate = {};
    if (startDate) filter.transactionDate.$gte = new Date(startDate);
    if (endDate) filter.transactionDate.$lte = new Date(endDate);
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [ledger, total] = await Promise.all([
    StockLedger.find(filter)
      .populate('orgUnit', 'name code')
      .populate('performedBy', 'email')
      .sort({ transactionDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    StockLedger.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: ledger,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  });
};

export const getStockBalance = async (req: Request, res: Response) => {
  const orgUnitRaw = qString(req.query.orgUnit);
  const itemCodeRaw = qString(req.query.itemCode);

  if (!orgUnitRaw) {
    throw new ValidationError('orgUnit is required');
  }
  if (!Types.ObjectId.isValid(orgUnitRaw)) {
    throw new ValidationError('Invalid orgUnit');
  }

  const pipeline: any[] = [
    {
      $match: {
        orgUnit: new Types.ObjectId(orgUnitRaw),
        ...(itemCodeRaw && { itemCode: itemCodeRaw.toUpperCase() }),
      },
    },
    {
      $sort: { itemCode: 1, transactionDate: -1, createdAt: -1 },
    },
    {
      $group: {
        _id: '$itemCode',
        itemName: { $first: '$itemName' },
        unit: { $first: '$unit' },
        balance: { $first: '$balanceQuantity' },
        lastTransaction: { $first: '$transactionDate' },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ];

  const balances = await StockLedger.aggregate(pipeline);

  res.json({
    success: true,
    data: balances.map((b) => ({
      itemCode: b._id,
      itemName: b.itemName,
      unit: b.unit,
      balance: b.balance,
      lastTransaction: b.lastTransaction,
    })),
    count: balances.length,
  });
};

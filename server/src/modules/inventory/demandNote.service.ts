/**
 * DemandNote Workflow Service
 * Handles state transitions and business logic
 */

import mongoose from 'mongoose';
import DemandNote, { IDemandNote } from './demandNote.model';
import IssueNote from './issueNote.model';
import StockLedger from './stockLedger.model';
import OfficerProfile from '../orgUnit/officerProfile.model';
import { AppError, AuthorizationError, NotFoundError, ValidationError } from '../../utils/errors';
import { logger } from '../../config/logger';

export class DemandNoteWorkflowService {
  /**
   * Submit demand note (draft → submitted)
   */
  static async submitDemand(
    demandId: string,
    userId: string,
    remarks?: string
  ): Promise<IDemandNote> {
    const demand = await DemandNote.findById(demandId);

    if (!demand) {
      throw new NotFoundError('Demand note not found');
    }

    if (demand.status !== 'draft') {
      throw new ValidationError(`Cannot submit demand in ${demand.status} status`);
    }

    demand.changeStatus('submitted', new mongoose.Types.ObjectId(userId), remarks);
    await demand.save();

    logger.info({ demandId, demandNumber: demand.demandNumber }, 'Demand note submitted');

    return demand;
  }

  /**
   * Approve demand note (submitted → approved)
   */
  static async approveDemand(
    demandId: string,
    userId: string,
    approvedItems: { itemCode: string; approvedQuantity: number }[],
    remarks?: string
  ): Promise<IDemandNote> {
    const demand = await DemandNote.findById(demandId);

    if (!demand) {
      throw new NotFoundError('Demand note not found');
    }

    if (demand.status !== 'submitted') {
      throw new ValidationError(`Cannot approve demand in ${demand.status} status`);
    }

    // Get approving officer (userId is the OfficerProfile._id from JWT)
    const officer = await OfficerProfile.findById(userId);
    if (!officer) {
      throw new AuthorizationError('User does not have officer profile');
    }

    // Update approved quantities
    approvedItems.forEach(({ itemCode, approvedQuantity }) => {
      const item = demand.items.find(i => i.itemCode === itemCode);
      if (item) {
        item.approvedQuantity = approvedQuantity;
      }
    });

    demand.approvingOfficer = officer._id;
    demand.changeStatus('approved', new mongoose.Types.ObjectId(userId), remarks);
    await demand.save();

    logger.info({ demandId, demandNumber: demand.demandNumber, approver: officer.name }, 'Demand note approved');

    return demand;
  }

  /**
   * Reject demand note (submitted → rejected)
   */
  static async rejectDemand(
    demandId: string,
    userId: string,
    rejectionReason: string
  ): Promise<IDemandNote> {
    const demand = await DemandNote.findById(demandId);

    if (!demand) {
      throw new NotFoundError('Demand note not found');
    }

    if (demand.status !== 'submitted') {
      throw new ValidationError(`Cannot reject demand in ${demand.status} status`);
    }

    demand.rejectionReason = rejectionReason;
    demand.changeStatus('rejected', new mongoose.Types.ObjectId(userId), rejectionReason);
    await demand.save();

    logger.info({ demandId, demandNumber: demand.demandNumber }, 'Demand note rejected');

    return demand;
  }

  /**
   * Issue stock (approved → issued)
   * Creates IssueNote and StockLedger entries
   */
  static async issueDemand(
    demandId: string,
    userId: string,
    issuingOrgUnit: string,
    issuedItems: {
      itemCode: string;
      issuedQuantity: number;
      batchNumber?: string;
      expiryDate?: Date;
    }[],
    remarks?: string
  ): Promise<{ demand: IDemandNote; issueNote: any }> {
    const demand = await DemandNote.findById(demandId)
      .populate('requestingOrgUnit')
      .populate('requestingOfficer');

    if (!demand) {
      throw new NotFoundError('Demand note not found');
    }

    if (demand.status !== 'approved') {
      throw new ValidationError(`Cannot issue demand in ${demand.status} status`);
    }

    // Get issuing officer (userId is the OfficerProfile._id from JWT)
    const issuingOfficer = await OfficerProfile.findById(userId);
    if (!issuingOfficer) {
      throw new AuthorizationError('User does not have officer profile');
    }

    // Update issued quantities in demand note
    issuedItems.forEach(({ itemCode, issuedQuantity }) => {
      const item = demand.items.find(i => i.itemCode === itemCode);
      if (item) {
        item.issuedQuantity = issuedQuantity;
      }
    });

    // Create issue note
    const issueNote = await IssueNote.create({
      demandNote: demand._id,
      fiscalYear: demand.fiscalYear,
      issuingOrgUnit: new mongoose.Types.ObjectId(issuingOrgUnit),
      receivingOrgUnit: demand.requestingOrgUnit,
      issuingOfficer: issuingOfficer._id,
      receivingOfficer: demand.requestingOfficer,
      items: issuedItems.map(item => {
        const demandItem = demand.items.find(i => i.itemCode === item.itemCode);
        return {
          itemCode: item.itemCode,
          itemName: demandItem?.itemName || '',
          specification: demandItem?.specification,
          unit: demandItem?.unit || '',
          issuedQuantity: item.issuedQuantity,
          batchNumber: item.batchNumber,
          expiryDate: item.expiryDate,
        };
      }),
      status: 'issued',
      remarks,
    });

    // Create stock ledger entries (deduct from issuing unit)
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      for (const item of issuedItems) {
        const demandItem = demand.items.find(i => i.itemCode === item.itemCode);
        
        await StockLedger.recordIssue({
          itemCode: item.itemCode,
          itemName: demandItem?.itemName || '',
          orgUnit: new mongoose.Types.ObjectId(issuingOrgUnit),
          fiscalYear: demand.fiscalYear,
          quantity: item.issuedQuantity,
          unit: demandItem?.unit || '',
          referenceType: 'IssueNote',
          referenceId: issueNote._id,
          referenceNumber: issueNote.issueNumber,
          performedBy: new mongoose.Types.ObjectId(userId),
          remarks: `Issued for ${demand.demandNumber}`,
        });
      }

      demand.issuingOfficer = issuingOfficer._id;
      demand.issueNote = issueNote._id;
      demand.changeStatus('issued', new mongoose.Types.ObjectId(userId), remarks);
      await demand.save({ session });

      await session.commitTransaction();

      logger.info(
        { demandId, demandNumber: demand.demandNumber, issueNumber: issueNote.issueNumber },
        'Demand note issued with stock ledger entries'
      );

      return { demand, issueNote };
    } catch (error: any) {
      await session.abortTransaction();
      logger.error({ error: error.message }, 'Failed to issue demand note');
      throw new AppError(`Failed to issue stock: ${error.message}`, 500);
    } finally {
      session.endSession();
    }
  }

  /**
   * Receive stock (issued → received)
   * Creates StockLedger entries for receiving unit
   */
  static async receiveDemand(
    demandId: string,
    userId: string,
    remarks?: string,
    receiverSignature?: string
  ): Promise<IDemandNote> {
    const demand = await DemandNote.findById(demandId)
      .populate('issueNote')
      .populate('requestingOrgUnit');

    if (!demand) {
      throw new NotFoundError('Demand note not found');
    }

    if (demand.status !== 'issued') {
      throw new ValidationError(`Cannot receive demand in ${demand.status} status`);
    }

    if (!demand.issueNote) {
      throw new ValidationError('No issue note found for this demand');
    }

    // Get receiving officer (userId is the OfficerProfile._id from JWT)
    const receivingOfficer = await OfficerProfile.findById(userId);
    if (!receivingOfficer) {
      throw new AuthorizationError('User does not have officer profile');
    }

    const issueNote = await IssueNote.findById(demand.issueNote);
    if (!issueNote) {
      throw new NotFoundError('Issue note not found');
    }

    // Create stock ledger entries (add to receiving unit)
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      for (const item of issueNote.items) {
        await StockLedger.recordReceipt({
          itemCode: item.itemCode,
          itemName: item.itemName,
          orgUnit: demand.requestingOrgUnit as any,
          fiscalYear: demand.fiscalYear,
          quantity: item.issuedQuantity,
          unit: item.unit,
          referenceType: 'IssueNote',
          referenceId: issueNote._id,
          referenceNumber: issueNote.issueNumber,
          performedBy: new mongoose.Types.ObjectId(userId),
          remarks: `Received for ${demand.demandNumber}`,
        });
      }

      issueNote.status = 'received';
      issueNote.receivedDate = new Date();
      if (receiverSignature) {
        issueNote.receiverSignature = receiverSignature;
      }
      await issueNote.save({ session });

      demand.receivingOfficer = receivingOfficer._id;
      demand.changeStatus('received', new mongoose.Types.ObjectId(userId), remarks);
      await demand.save({ session });

      await session.commitTransaction();

      logger.info(
        { demandId, demandNumber: demand.demandNumber },
        'Demand note received with stock ledger entries'
      );

      return demand;
    } catch (error: any) {
      await session.abortTransaction();
      logger.error({ error: error.message }, 'Failed to receive demand note');
      throw new AppError(`Failed to receive stock: ${error.message}`, 500);
    } finally {
      session.endSession();
    }
  }

  /**
   * Cancel demand note
   */
  static async cancelDemand(
    demandId: string,
    userId: string,
    reason: string
  ): Promise<IDemandNote> {
    const demand = await DemandNote.findById(demandId);

    if (!demand) {
      throw new NotFoundError('Demand note not found');
    }

    if (['issued', 'received'].includes(demand.status)) {
      throw new ValidationError('Cannot cancel demand that has been issued or received');
    }

    demand.changeStatus('cancelled', new mongoose.Types.ObjectId(userId), reason);
    await demand.save();

    logger.info({ demandId, demandNumber: demand.demandNumber }, 'Demand note cancelled');

    return demand;
  }
}

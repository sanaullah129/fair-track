import SummaryModel from '../../models/Summary.model';
import TransactionModel from '../../models/Transaction.model';
import ProfileRepository from '../Profiles/Profile.repository';
import { TransactionType, type ISummaryModel } from '../../models/IModels';
import logger from '../../configs/loggerConfig';
import type { ClientSession } from 'mongoose';

/**
 * Summaries are a cache of per-profile totals. Every write path rebuilds the cache from the
 * profile's transactions instead of applying increments, so a missed or concurrent update can
 * never leave the totals permanently wrong.
 */
class SummaryRepository {
  private _profileRepository: ProfileRepository;

  constructor() {
    this._profileRepository = new ProfileRepository();
  }

  public async getSummaryByProfileId(profileId: string): Promise<ISummaryModel | null> {
    try {
      logger.info({ profileId }, 'Fetching summary for profile');
      const summary = await SummaryModel.findOne({ profileId, deletedAt: null });
      return summary;
    } catch (error: any) {
      logger.error({ error: error.message }, 'Error fetching summary');
      throw error;
    }
  }

  public async softDeleteSummary(profileId: string, deletedBy?: string, session?: ClientSession): Promise<void> {
    await SummaryModel.findOneAndUpdate(
      { profileId, deletedAt: null },
      { deletedAt: new Date(), deletedBy: deletedBy || null },
      { session }
    );
    logger.info({ profileId }, 'Profile summary soft deleted');
  }

  public async recomputeSummaryForProfile(
    userId: string,
    profileId: string,
    session?: ClientSession
  ): Promise<void> {
    try {
      if (!userId || !profileId) {
        logger.warn({ userId, profileId }, 'Skipping summary recompute - missing required identifiers');
        return;
      }

      const profile = await this._profileRepository.findProfileById(profileId, session);
      if (!profile) {
        logger.warn({ profileId }, 'Profile not found for summary recompute');
        return;
      }

      if (profile.userId.toString() !== userId.toString()) {
        logger.warn({ userId, profileId }, 'User does not own profile for summary recompute');
        return;
      }

      const totals = await TransactionModel.aggregate<{ _id: string; total: number }>([
        { $match: { profileId, userId, deletedAt: null } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]).session(session ?? null);

      const totalIncome = totals.find((t) => t._id === TransactionType.CREDIT)?.total ?? 0;
      const totalExpense = totals.find((t) => t._id === TransactionType.DEBIT)?.total ?? 0;

      const updatedSummary = await SummaryModel.findOneAndUpdate(
        { profileId, deletedAt: null },
        {
          $set: {
            currentBalance: totalIncome - totalExpense,
            totalIncome,
            totalExpense,
            updatedBy: userId,
          },
          // createdBy is required by the schema; upserts skip validation, so set it here.
          $setOnInsert: { createdBy: userId },
        },
        { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true, session }
      );

      logger.info(
        {
          profileId,
          userId,
          currentBalance: updatedSummary?.currentBalance,
          totalIncome: updatedSummary?.totalIncome,
          totalExpense: updatedSummary?.totalExpense,
        },
        'Summary recomputed successfully for profile'
      );
    } catch (error: any) {
      logger.error(
        { userId, profileId, error: error.message },
        'Error recomputing summary for profile'
      );
      throw error;
    }
  }
}

export default SummaryRepository;

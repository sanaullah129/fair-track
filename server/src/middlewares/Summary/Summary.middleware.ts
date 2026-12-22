import { Request, Response } from 'express';
import SummaryController from '../../controllers/Summary/Summary.controller';
import ProfileRepository from '../../repositories/Profiles/Profile.repository';
import logger from '../../configs/loggerConfig';
import { isOwnedBy, requireObjectIdParam, requireUserId } from '../../helpers/ownership';

class SummaryMiddleware {
  private summaryController = new SummaryController();
  private profileRepository = new ProfileRepository();

  public async getSummaryByProfileId(req: Request, res: Response): Promise<void> {
    try {
      logger.info('Get summary request received');
      const userId = requireUserId(req, res);
      if (!userId) return;

      const profileId = requireObjectIdParam(res, req.params.profileId, 'profileId');
      if (!profileId) return;

      const profile = await this.profileRepository.findProfileById(profileId);
      if (!isOwnedBy(profile, userId)) {
        logger.warn({ profileId, userId }, 'Profile not found for summary');
        res.status(404).json({ message: 'Profile not found' });
        return;
      }

      const summary = await this.summaryController.getSummaryByProfileId(profileId);

      // A profile with no transactions yet has no summary row: report zeros, not an error.
      res.status(200).json({
        message: 'Summary fetched successfully',
        summary: summary ?? { profileId, currentBalance: 0, totalIncome: 0, totalExpense: 0 },
      });
    } catch (error: any) {
      logger.error({ error: error.message }, 'Error in get summary middleware');
      res.status(500).json({ message: 'Internal server error', error: error.message });
    }
  }
}

export default SummaryMiddleware;

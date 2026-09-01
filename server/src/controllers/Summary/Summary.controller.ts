import SummaryRepository from '../../repositories/Summary/Summary.repository';
import logger from '../../configs/loggerConfig';
import { TransactionType, type ISummaryModel } from '../../models/IModels';
import TransactionModel from "../../models/Transaction.model";


class SummaryController {
  private _summaryRepository: SummaryRepository;

  constructor() {
    this._summaryRepository = new SummaryRepository();
  }

  public async getSummaryByProfileId(profileId: string): Promise<ISummaryModel | null> {
    try {
      // await this.summary(profileId);
      logger.info({ profileId }, 'Fetching summary via controller');
      const summary = await this._summaryRepository.getSummaryByProfileId(profileId);
      if (!summary) {
        logger.warn({ profileId }, 'Summary not found');
      }
      return summary;
    } catch (error: any) {
      logger.error({ error: error.message }, 'Error fetching summary');
      throw error;
    }
  }

  private async summary(profileId: string) {
    try {
      const creditTransactions = await TransactionModel.find({
        profileId,
        type: TransactionType.CREDIT,
        deletedAt: null,
      });
      console.log('Credit transactions:', creditTransactions.length);

      const debitTransactions = await TransactionModel.find({
        profileId,
        type: TransactionType.DEBIT,
        deletedAt: null,
      });
      console.log('Debit transactions:', debitTransactions.length);

      const totalIncome = creditTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
      const totalExpense = debitTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
      const currentBalance = totalIncome - totalExpense;

      console.log('Total income:', totalIncome);
      console.log('Total expense:', totalExpense);
      console.log('Current balance:', currentBalance);

    } catch (error: any) {
      logger.error({ error: error.message }, 'Error in summary method');
      throw error;
    }
  }

}

export default SummaryController;

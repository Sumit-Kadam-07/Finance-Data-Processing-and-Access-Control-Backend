const FinancialRecord = require('../models/financialRecord.model');
const { RECORD_TYPES } = require('../utils/constants');

const buildMatchStage = (query = {}) => {
  const match = { isDeleted: false };

  if (query.type) {
    match.type = query.type;
  }

  if (query.category) {
    match.category = new RegExp(query.category, 'i');
  }

  if (query.startDate || query.endDate) {
    match.date = {};

    if (query.startDate) {
      const startDate = new Date(query.startDate);
      startDate.setHours(0, 0, 0, 0);
      match.date.$gte = startDate;
    }

    if (query.endDate) {
      const endDate = new Date(query.endDate);
      endDate.setHours(23, 59, 59, 999);
      match.date.$lte = endDate;
    }
  }

  if (query.search) {
    match.$or = [
      { category: new RegExp(query.search, 'i') },
      { notes: new RegExp(query.search, 'i') }
    ];
  }

  return match;
};

const getDashboardSummary = async (filters) => {
  const match = buildMatchStage(filters);

  const [totals, categoryWiseTotals, monthlyTrends, recentTransactions] = await Promise.all([
    FinancialRecord.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]),
    FinancialRecord.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            category: '$category',
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      {
        $project: {
          _id: 0,
          category: '$_id.category',
          type: '$_id.type',
          total: 1
        }
      },
      { $sort: { total: -1 } }
    ]),
    FinancialRecord.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          type: '$_id.type',
          total: 1
        }
      },
      { $sort: { year: 1, month: 1 } }
    ]),
    FinancialRecord.find(match)
      .populate('createdBy', 'name email role')
      .sort({ date: -1, createdAt: -1 })
      .limit(10)
  ]);

  const income = totals.find((entry) => entry._id === RECORD_TYPES.INCOME)?.total || 0;
  const expenses = totals.find((entry) => entry._id === RECORD_TYPES.EXPENSE)?.total || 0;

  return {
    totalIncome: income,
    totalExpenses: expenses,
    netBalance: income - expenses,
    categoryWiseTotals,
    monthlyTrends,
    recentTransactions
  };
};

module.exports = {
  buildMatchStage,
  getDashboardSummary
};

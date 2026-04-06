const asyncHandler = require('../utils/asyncHandler');
const { getDashboardSummary } = require('../services/dashboard.service');

const getSummary = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.query);

  res.status(200).json({
    success: true,
    data: summary
  });
});

module.exports = {
  getSummary
};

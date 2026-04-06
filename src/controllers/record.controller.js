const FinancialRecord = require('../models/financialRecord.model');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { buildMatchStage } = require('../services/dashboard.service');

const createRecord = asyncHandler(async (req, res) => {
  const record = await FinancialRecord.create({
    ...req.body,
    createdBy: req.user._id
  });

  res.status(201).json({
    success: true,
    message: 'Financial record created successfully',
    data: record
  });
});

const getRecords = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  const match = buildMatchStage(req.query);

  const [records, total] = await Promise.all([
    FinancialRecord.find(match)
      .populate('createdBy', 'name email role')
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    FinancialRecord.countDocuments(match)
  ]);

  res.status(200).json({
    success: true,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    },
    data: records
  });
});

const updateRecord = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const record = await FinancialRecord.findOneAndUpdate(
    { _id: id, isDeleted: false },
    req.body,
    { new: true, runValidators: true }
  );

  if (!record) {
    throw new ApiError(404, 'Financial record not found');
  }

  res.status(200).json({
    success: true,
    message: 'Financial record updated successfully',
    data: record
  });
});

const deleteRecord = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const record = await FinancialRecord.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true },
    { new: true }
  );

  if (!record) {
    throw new ApiError(404, 'Financial record not found');
  }

  res.status(200).json({
    success: true,
    message: 'Financial record deleted successfully'
  });
});

module.exports = {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord
};

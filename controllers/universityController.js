import mongoose from "mongoose";
import University from "../models/University.js";
import {
  UNIVERSITY_LIST_PROJECTION,
  buildUniversityFilter,
  parsePaginationQuery,
  parseSortQuery,
  parseUniversityQuery,
  parseUniversityWriteBody,
  sendErrorResponse,
} from "./universityControllerHelpers.js";

// GET /api/universities  -> get all universities (with optional filters)
export const getUniversities = async (req, res) => {
  try {
    const parsedQuery = parseUniversityQuery(req.query);
    if (parsedQuery.error) {
      return sendErrorResponse(res, 400, parsedQuery.error);
    }

    const parsedSort = parseSortQuery(parsedQuery.value);
    if (parsedSort.error) {
      return sendErrorResponse(res, 400, parsedSort.error);
    }

    const parsedPagination = parsePaginationQuery(parsedQuery.value);
    if (parsedPagination.error) {
      return sendErrorResponse(res, 400, parsedPagination.error);
    }

    const filter = buildUniversityFilter(parsedQuery.value);
    const sort = parsedSort.value;
    const { pageNumber, limitNumber, skip } = parsedPagination.value;

    // Total count (for this filter)
    const total = await University.countDocuments(filter);

    // Get paginated results
    const universities = await University.find(filter)
      .select(UNIVERSITY_LIST_PROJECTION)
      .sort(sort)
      .skip(skip)
      .limit(limitNumber)
      .lean();

    return res.json({
      currentPage: pageNumber,
      totalPages: Math.ceil(total / limitNumber),
      totalResults: total,
      results: universities,
    });
  } catch (err) {
    console.error("Error in getUniversities:", err.message);
    return sendErrorResponse(res, 500, "Server error");
  }
};

// POST /api/universities  -> add a new university
export const addUniversity = async (req, res) => {
  const { value: payload, error } = parseUniversityWriteBody(req.body);
  if (error) {
    return sendErrorResponse(res, 400, error);
  }

  try {
    const newUni = new University(payload);
    const savedUni = await newUni.save();
    return res.status(201).json(savedUni);
  } catch (err) {
    console.error("Error in addUniversity:", err.message);

    if (err.name === "ValidationError") {
      return sendErrorResponse(res, 400, "Validation error", err.message);
    }

    return sendErrorResponse(res, 500, "Server error");
  }
};

// GET /api/universities/:id  -> get one by ID
export const getUniversityById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return sendErrorResponse(res, 400, "Invalid university ID format");
  }

  try {
    const uni = await University.findById(id).lean();

    if (!uni) {
      return sendErrorResponse(res, 404, "University not found");
    }

    return res.json(uni);
  } catch (err) {
    console.error("Error in getUniversityById:", err);
    return sendErrorResponse(res, 500, "Server error");
  }
};

// PUT /api/universities/:id  -> update by ID
export const updateUniversity = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return sendErrorResponse(res, 400, "Invalid university ID format");
  }

  const { value: payload, error } = parseUniversityWriteBody(req.body);
  if (error) {
    return sendErrorResponse(res, 400, error);
  }

  try {
    const updated = await University.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return sendErrorResponse(res, 404, "University not found");
    }

    return res.json(updated);
  } catch (err) {
    console.error("Error in updateUniversity:", err);

    if (err.name === "ValidationError") {
      return sendErrorResponse(res, 400, "Validation error", err.message);
    }

    return sendErrorResponse(res, 500, "Server error");
  }
};

// DELETE /api/universities/:id  -> delete by ID
export const deleteUniversity = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return sendErrorResponse(res, 400, "Invalid university ID format");
  }

  try {
    const removed = await University.findByIdAndDelete(id);

    if (!removed) {
      return sendErrorResponse(res, 404, "University not found");
    }

    return res.json({ message: "University deleted successfully" });
  } catch (err) {
    console.error("Error in deleteUniversity:", err);
    return sendErrorResponse(res, 500, "Server error");
  }
};

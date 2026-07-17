import mongoose from "mongoose";
import University from "../models/University.js";

const SEARCH_QUERY_FIELDS = [
  "province",
  "city",
  "location",
  "program",
  "name",
  "search",
];
const SUPPORTED_QUERY_FIELDS = [
  ...SEARCH_QUERY_FIELDS,
  "sortBy",
  "sortOrder",
  "page",
  "limit",
];
const ALLOWED_SORT_FIELDS = ["name", "ranking", "location", "province", "city"];
const MAX_SEARCH_LENGTH = 100;
const MAX_PAGE_SIZE = 100;

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Pagination policy: omitted values use defaults; supplied invalid values return 400.
const parsePositiveInteger = (value, field, defaultValue, maxValue) => {
  if (value === undefined) {
    return { value: defaultValue };
  }

  if (!/^\d+$/.test(value)) {
    return { error: `Query parameter "${field}" must be a positive integer.` };
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return { error: `Query parameter "${field}" must be a positive integer.` };
  }

  if (maxValue && parsed > maxValue) {
    return {
      error: `Query parameter "${field}" must not exceed ${maxValue}.`,
    };
  }

  return { value: parsed };
};

// GET /api/universities  -> get all universities (with optional filters)
export const getUniversities = async (req, res) => {
  try {
    const query = {};

    for (const field of SUPPORTED_QUERY_FIELDS) {
      const value = req.query[field];

      if (value !== undefined && typeof value !== "string") {
        return res.status(400).json({
          message: `Query parameter "${field}" must be a single string value.`,
        });
      }

      query[field] = value;
    }

    for (const field of SEARCH_QUERY_FIELDS) {
      if (query[field] && query[field].length > MAX_SEARCH_LENGTH) {
        return res.status(400).json({
          message: `Query parameter "${field}" must be ${MAX_SEARCH_LENGTH} characters or fewer.`,
        });
      }
    }

    const {
      province,
      location,
      city,
      program,
      name,
      search,
      sortBy,
      sortOrder,
      page,
      limit,
    } = query;

    if (sortBy && !ALLOWED_SORT_FIELDS.includes(sortBy)) {
      return res.status(400).json({
        message: `Query parameter "sortBy" must be one of: ${ALLOWED_SORT_FIELDS.join(
          ", "
        )}.`,
      });
    }

    if (sortOrder && !["asc", "desc"].includes(sortOrder)) {
      return res.status(400).json({
        message: 'Query parameter "sortOrder" must be either "asc" or "desc".',
      });
    }

    const parsedPage = parsePositiveInteger(page, "page", 1);
    if (parsedPage.error) {
      return res.status(400).json({ message: parsedPage.error });
    }

    const parsedLimit = parsePositiveInteger(
      limit,
      "limit",
      10,
      MAX_PAGE_SIZE
    );
    if (parsedLimit.error) {
      return res.status(400).json({ message: parsedLimit.error });
    }

    const filter = {};

    // province filter (case-insensitive exact match)
    if (province) {
      filter.province = {
        $regex: `^${escapeRegex(province)}$`,
        $options: "i",
      };
    }

    // ✅ name search (support both "name" and old "search")
    const nameQuery = name || search;
    if (nameQuery) {
      filter.name = { $regex: escapeRegex(nameQuery), $options: "i" };
    }

    // ✅ city/location: support both and match either city OR location text
    const cityQuery = city || location;
    if (cityQuery) {
      const escapedCityQuery = escapeRegex(cityQuery);
      filter.$or = [
        { city: { $regex: escapedCityQuery, $options: "i" } },
        { location: { $regex: escapedCityQuery, $options: "i" } },
      ];
    }

    // program filter (array-friendly, case-insensitive)
    if (program) {
      filter.programs = { $regex: escapeRegex(program), $options: "i" };
    }

    // Sorting
    let sort = { ranking: -1 }; // default

    if (sortBy) {
      const order = sortOrder === "desc" ? -1 : 1; // default asc
      sort = { [sortBy]: order };
    }

    // ⭐ Pagination
    const pageNumber = parsedPage.value;
    const limitNumber = parsedLimit.value;
    const skip = (pageNumber - 1) * limitNumber;

    // Total count (for this filter)
    const total = await University.countDocuments(filter);

    // Get paginated results
    const universities = await University.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limitNumber);

    return res.json({
      currentPage: pageNumber,
      totalPages: Math.ceil(total / limitNumber),
      totalResults: total,
      results: universities,
    });
  } catch (err) {
    console.error("Error in getUniversities:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

//------------------------------------------------------------ADD SECTION--------------------------------------------------------------------------

// POST /api/universities  -> add a new university
export const addUniversity = async (req, res) => {
  try {
    const newUni = new University(req.body);
    const savedUni = await newUni.save();
    return res.status(201).json(savedUni);
  } catch (err) {
    console.error("Error in addUniversity:", err.message);

    if (err.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: "Validation error", details: err.message });
    }

    return res.status(500).json({ message: "Server error" });
  }
};

//---------------------------------------------------------------GET UNI BY ID -----------------------------------------------------------------------

// GET /api/universities/:id  -> get one by ID
export const getUniversityById = async (req, res) => {
  const { id } = req.params;

  // ✅ Pre-check ID format
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid university ID format" });
  }

  try {
    const uni = await University.findById(id);

    if (!uni) {
      return res.status(404).json({ message: "University not found" });
    }

    return res.json(uni);
  } catch (err) {
    console.error("Error in getUniversityById:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

//-----------------------------------------------------------UPDATE BY ID---------------------------------------------------------------------------

// PUT /api/universities/:id  -> update by ID
export const updateUniversity = async (req, res) => {
  const { id } = req.params;

  // ✅ Pre-check ID format
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid university ID format" });
  }

  try {
    const updated = await University.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "University not found" });
    }

    return res.json(updated);
  } catch (err) {
    console.error("Error in updateUniversity:", err);

    if (err.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: "Validation error", details: err.message });
    }

    return res.status(500).json({ message: "Server error" });
  }
};

//-------------------------------------------------------DELETE BY ID-------------------------------------------------------------------------------

// DELETE /api/universities/:id  -> delete by ID
export const deleteUniversity = async (req, res) => {
  const { id } = req.params;

  // ✅ Pre-check ID format
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid university ID format" });
  }

  try {
    const removed = await University.findByIdAndDelete(id);

    if (!removed) {
      return res.status(404).json({ message: "University not found" });
    }

    return res.json({ message: "University deleted successfully" });
  } catch (err) {
    console.error("Error in deleteUniversity:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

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
const UNIVERSITY_LIST_PROJECTION = {
  name: 1,
  location: 1,
  city: 1,
  province: 1,
  ranking: 1,
  programs: 1,
  website: 1,
  tuitionFeeMin: 1,
  tuitionFeeMax: 1,
  tuitionFeeCurrency: 1,
};
const ALLOWED_UNIVERSITY_FIELDS = [
  "name",
  "location",
  "city",
  "province",
  "ranking",
  "programs",
  "website",
  "description",
  "tuitionFeeMin",
  "tuitionFeeMax",
  "tuitionFeeCurrency",
  "tuitionFeeNote",
  "admissionCycles",
  "admissionNotes",
  "logoUrl",
  "heroImageUrl",
  "galleryImages",
];
const ALLOWED_UNIVERSITY_FIELD_SET = new Set(ALLOWED_UNIVERSITY_FIELDS);
const ALLOWED_ADMISSION_CYCLE_FIELDS = new Set([
  "name",
  "applicationOpenDate",
  "applicationDeadline",
  "notes",
]);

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

const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const findForbiddenMongoKey = (value, path = "body") => {
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const forbiddenPath = findForbiddenMongoKey(value[index], `${path}[${index}]`);
      if (forbiddenPath) return forbiddenPath;
    }
    return null;
  }

  if (!isObject(value)) return null;

  for (const [key, nestedValue] of Object.entries(value)) {
    const keyPath = `${path}.${key}`;
    if (key.startsWith("$") || key.includes(".")) return keyPath;

    const forbiddenPath = findForbiddenMongoKey(nestedValue, keyPath);
    if (forbiddenPath) return forbiddenPath;
  }

  return null;
};

const allowlistUniversityBody = (body) => {
  if (!isObject(body)) {
    return { error: "Request body must be a JSON object." };
  }

  const forbiddenPath = findForbiddenMongoKey(body);
  if (forbiddenPath) {
    return {
      error: `MongoDB operator and dotted-path keys are not allowed: "${forbiddenPath}".`,
    };
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !ALLOWED_UNIVERSITY_FIELD_SET.has(field)
  );
  if (unknownFields.length > 0) {
    return {
      error: `Unknown university fields: ${unknownFields.join(", ")}.`,
    };
  }

  if (body.admissionCycles !== undefined) {
    if (!Array.isArray(body.admissionCycles)) {
      return { error: 'Field "admissionCycles" must be an array.' };
    }

    for (let index = 0; index < body.admissionCycles.length; index += 1) {
      const cycle = body.admissionCycles[index];
      if (!isObject(cycle)) {
        return {
          error: `Field "admissionCycles[${index}]" must be an object.`,
        };
      }

      const unknownCycleFields = Object.keys(cycle).filter(
        (field) => !ALLOWED_ADMISSION_CYCLE_FIELDS.has(field)
      );
      if (unknownCycleFields.length > 0) {
        return {
          error: `Unknown fields in admissionCycles[${index}]: ${unknownCycleFields.join(
            ", "
          )}.`,
        };
      }
    }
  }

  const payload = {};
  for (const field of ALLOWED_UNIVERSITY_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      payload[field] = body[field];
    }
  }

  return { payload };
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
    let sort = { ranking: 1 }; // lower rank numbers are better; #1 comes first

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
    return res.status(500).json({ message: "Server error" });
  }
};

//------------------------------------------------------------ADD SECTION--------------------------------------------------------------------------

// POST /api/universities  -> add a new university
export const addUniversity = async (req, res) => {
  const { payload, error } = allowlistUniversityBody(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const newUni = new University(payload);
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
    const uni = await University.findById(id).lean();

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

  const { payload, error } = allowlistUniversityBody(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const updated = await University.findByIdAndUpdate(id, payload, {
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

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

export const UNIVERSITY_LIST_PROJECTION = {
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

export const ALLOWED_UNIVERSITY_FIELDS = [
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

export const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const parseUniversityQuery = (rawQuery) => {
  const query = {};

  for (const field of SUPPORTED_QUERY_FIELDS) {
    const value = rawQuery[field];

    if (value !== undefined && typeof value !== "string") {
      return {
        error: `Query parameter "${field}" must be a single string value.`,
      };
    }

    query[field] = value;
  }

  for (const field of SEARCH_QUERY_FIELDS) {
    if (query[field] && query[field].length > MAX_SEARCH_LENGTH) {
      return {
        error: `Query parameter "${field}" must be ${MAX_SEARCH_LENGTH} characters or fewer.`,
      };
    }
  }

  return { value: query };
};

// Omitted pagination values use defaults; supplied invalid values return 400.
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

export const parsePaginationQuery = ({ page, limit }) => {
  const parsedPage = parsePositiveInteger(page, "page", 1);
  if (parsedPage.error) return { error: parsedPage.error };

  const parsedLimit = parsePositiveInteger(
    limit,
    "limit",
    10,
    MAX_PAGE_SIZE
  );
  if (parsedLimit.error) return { error: parsedLimit.error };

  const pageNumber = parsedPage.value;
  const limitNumber = parsedLimit.value;

  return {
    value: {
      pageNumber,
      limitNumber,
      skip: (pageNumber - 1) * limitNumber,
    },
  };
};

export const parseSortQuery = ({ sortBy, sortOrder }) => {
  if (sortBy && !ALLOWED_SORT_FIELDS.includes(sortBy)) {
    return {
      error: `Query parameter "sortBy" must be one of: ${ALLOWED_SORT_FIELDS.join(
        ", "
      )}.`,
    };
  }

  if (sortOrder && !["asc", "desc"].includes(sortOrder)) {
    return {
      error: 'Query parameter "sortOrder" must be either "asc" or "desc".',
    };
  }

  if (!sortBy) {
    return { value: { ranking: 1 } };
  }

  return { value: { [sortBy]: sortOrder === "desc" ? -1 : 1 } };
};

export const buildUniversityFilter = ({
  province,
  location,
  city,
  program,
  name,
  search,
}) => {
  const filter = {};

  if (province) {
    filter.province = {
      $regex: `^${escapeRegex(province)}$`,
      $options: "i",
    };
  }

  // Preserve the current aliases and precedence for older clients.
  const nameQuery = name || search;
  if (nameQuery) {
    filter.name = { $regex: escapeRegex(nameQuery), $options: "i" };
  }

  const cityQuery = city || location;
  if (cityQuery) {
    const escapedCityQuery = escapeRegex(cityQuery);
    filter.$or = [
      { city: { $regex: escapedCityQuery, $options: "i" } },
      { location: { $regex: escapedCityQuery, $options: "i" } },
    ];
  }

  if (program) {
    filter.programs = { $regex: escapeRegex(program), $options: "i" };
  }

  return filter;
};

const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const findForbiddenMongoKey = (value, path = "body") => {
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const forbiddenPath = findForbiddenMongoKey(
        value[index],
        `${path}[${index}]`
      );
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

export const parseUniversityWriteBody = (body) => {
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

  return { value: payload };
};

export const sendErrorResponse = (res, status, message, details) => {
  const response = { message };
  if (details !== undefined) response.details = details;
  return res.status(status).json(response);
};

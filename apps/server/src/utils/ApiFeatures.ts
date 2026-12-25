import type { Model, Query } from "mongoose";
import qs from "qs";

export class ApiFeatures<T> {
  constructor(
    public query: Query<T[], T>,
    public queryString: any,
  ) {}

  // =========================
  // Escape Regex
  // =========================

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // =========================
  // Filter
  // =========================

  filter() {
    const queryObj = { ...qs.parse(this.queryString) };

    const excludedField = [
      "page",
      "sort",
      "limit",
      "fields",
      "search",
      "searchFields",
    ];

    excludedField.forEach((field) => delete queryObj[field]);

    Object.entries(queryObj).forEach(([key, value]) => {
      if (typeof value === "string" && value.includes(",")) {
        queryObj[key] = {
          $in: value.split(",").map((item) => item.trim()),
        };
      }
    });

    let queryStr = JSON.stringify(queryObj);

    queryStr = queryStr.replace(/\b(lt|lte|gt|gte)\b/g, (match) => `$${match}`);

    this.query = this.query.find(JSON.parse(queryStr));

    return this;
  }

  // =========================
  // Direct Search
  // =========================

  search() {
    const searchTerm = this.queryString.search;

    if (typeof searchTerm !== "string" || !searchTerm.trim()) {
      return this;
    }

    const searchFields =
      typeof this.queryString.searchFields === "string"
        ? this.queryString.searchFields.split(",")
        : [];

    const directFields = [
      "fileName",
      "originalName",
      "firstName",
      "lastName",
      "nationalCode",
      "phoneNumber",
      "email",
      "note",
      "description",
    ];

    const safeFields = searchFields
      .map((field: string) => field.trim())
      .filter((field: string) => directFields.includes(field));

    if (safeFields.length === 0) return this;

    const escapedSearch = this.escapeRegex(searchTerm.trim());

    const conditions = safeFields.map((field: string) => ({
      [field]: {
        $regex: escapedSearch,
        $options: "i",
      },
    }));

    this.query = this.query.find({
      $or: conditions,
    });

    return this;
  }

  // =========================
  // Reference Search
  // =========================

  async searchReference(
    refModel: Model<any>,
    refField: string,
    searchFields: string[],
  ): Promise<this> {
    const searchTerm = this.queryString.search;

    if (
      typeof searchTerm !== "string" ||
      !searchTerm.trim() ||
      searchFields.length === 0
    ) {
      return this;
    }

    const escapedSearch = this.escapeRegex(searchTerm.trim());

    const conditions = searchFields.map((field) => ({
      [field]: {
        $regex: escapedSearch,
        $options: "i",
      },
    }));

    const matchedDocuments = await refModel
      .find({
        $or: conditions,
      })
      .select("_id")
      .lean();

    const matchedIds = matchedDocuments.map((document) => document._id);

    this.query = this.query.find({
      [refField]: {
        $in: matchedIds,
      },
    });

    return this;
  }

  // =========================
  // Sort
  // =========================

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(",").join(" ");

      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("-createdAt");
    }

    return this;
  }

  // =========================
  // Fields
  // =========================

  fields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(",").join(" ");

      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select("-__v");
    }

    return this;
  }

  // =========================
  // Pagination
  // =========================

  async pagination() {
    const total = await this.query.model.countDocuments(this.query.getFilter());

    const rawPage = Number(this.queryString.page);
    const rawLimit = Number(this.queryString.limit);

    const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

    const limit =
      Number.isSafeInteger(rawLimit) && rawLimit > 0
        ? Math.min(rawLimit, 100)
        : 10;

    const totalPages = Math.ceil(total / limit);

    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);

    return {
      total,
      page,
      totalPages,
      limit,
    };
  }
}

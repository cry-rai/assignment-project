import moment from "moment";

/**
 * Extract the budget value from a campaign object.
 * Checks common key variants (Budget, budget, and spaced/normalized keys) and
 * returns the corresponding value or null if not found.
 */
export const extractBudgetAmount = (campaignObject) => {
  if (!campaignObject || typeof campaignObject !== "object") return null;
  if (campaignObject.Budget != null) return campaignObject.Budget;
  if (campaignObject.budget != null) return campaignObject.budget;

  const budgetKey = Object.keys(campaignObject).find((key) => {
    const normalizedKey = key?.toLowerCase().replace(/\s+/g, "");
    return normalizedKey === "budget";
  });

  return budgetKey ? campaignObject[budgetKey] : null;
};

/**
 * Parse a date string into a Moment object using strict formats.
 * Returns the Moment object when valid or null when parsing fails.
 */
export const parseCampaignDateString = (dateValue) => {
  if (!dateValue) return null;
  const parsed = moment(String(dateValue).trim(), ["M/D/YYYY", "D/M/YYYY"], true);
  return parsed.isValid() ? parsed : null;
};

/**
 * Normalize a raw campaign record into a consistent shape used by the UI.
 * Converts budget and date fields, coerces IDs to numbers, and preserves the raw object.
 */
export const normalizeCampaignRecord = (rawCampaign) => {
  const budgetAmount = extractBudgetAmount(rawCampaign);

  return {
    id: rawCampaign?.id ?? null,
    name: rawCampaign?.name ?? "—",
    userId: rawCampaign?.userId != null ? Number(rawCampaign.userId) : null,
    startDate: parseCampaignDateString(rawCampaign?.startDate),
    endDate: parseCampaignDateString(rawCampaign?.endDate),
    budget:
      budgetAmount != null && !Number.isNaN(Number(budgetAmount))
        ? Number(budgetAmount)
        : null,
    raw: rawCampaign,
  };
};

/**
 * Format a Moment date for display in DD/MM/YYYY form or return a placeholder.
 */
export const formatDateForDisplay = (momentDate) =>
  momentDate ? momentDate.format("DD/MM/YYYY") : "—";

/**
 * Format a numeric budget into a short human-readable string (K, M, or full USD).
 * Returns a placeholder for null/NaN values.
 */
export const formatBudgetShort = (budgetNumber) => {
  if (budgetNumber == null || Number.isNaN(budgetNumber)) return "—";
  const absoluteValue = Math.abs(budgetNumber);

  const formatScaled = (scaledValue, suffix) => {
    const decimals = scaledValue < 10 ? 1 : 0;
    return `${Number(scaledValue.toFixed(decimals))}${suffix} USD`;
  };

  if (absoluteValue >= 1_000_000) return formatScaled(budgetNumber / 1_000_000, " M");
  if (absoluteValue >= 1_000) return formatScaled(budgetNumber / 1_000, "K");
  return `${Math.round(budgetNumber)} USD`;
};

/**
 * Determine whether a campaign is active today (inclusive of start/end dates).
 * Returns false when dates are missing or invalid.
 */
export const isCampaignActiveToday = (campaignStartDate, campaignEndDate) => {
  if (!campaignStartDate || !campaignEndDate) return false;
  const today = moment();
  return (
    today.isSameOrAfter(campaignStartDate, "day") &&
    today.isSameOrBefore(campaignEndDate, "day")
  );
};

/**
 * Filter and return campaigns visible under the given search query and date range.
 * Excludes records with invalid date ranges and applies search and date filters.
 */
export const computeVisibleCampaigns = (campaignList, searchQuery, selectedDateRange) => {
  const normalizedSearchQuery = (searchQuery || "").trim().toLowerCase();
  const isSearchEnabled = normalizedSearchQuery.length > 0;

  const rangeStartDate = selectedDateRange?.start ?? null;
  const rangeEndDate = selectedDateRange?.end ?? null;
  const isDateRangeEnabled = !!rangeStartDate && !!rangeEndDate;

  const isWithinSelectedRangeInclusive = (campaignDate) => {
    if (!campaignDate || !isDateRangeEnabled) return false;
    return (
      campaignDate.isSameOrAfter(rangeStartDate, "day") &&
      campaignDate.isSameOrBefore(rangeEndDate, "day")
    );
  };

  return (campaignList || []).filter((campaign) => {
    const hasInvalidCampaignDates =
      campaign.startDate &&
      campaign.endDate &&
      campaign.endDate.isBefore(campaign.startDate, "day");

    if (hasInvalidCampaignDates) return false;

    if (
      isSearchEnabled &&
      !String(campaign.name || "").toLowerCase().includes(normalizedSearchQuery)
    ) {
      return false;
    }

    if (isDateRangeEnabled) {
      const shouldShowBecauseDateMatches =
        isWithinSelectedRangeInclusive(campaign.startDate) ||
        isWithinSelectedRangeInclusive(campaign.endDate);

      if (!shouldShowBecauseDateMatches) return false;
    }

    return true;
  });
};

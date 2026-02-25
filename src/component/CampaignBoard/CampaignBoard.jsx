import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import moment from "moment";

export default function CampaignBoard({
  usersUrl = "https://jsonplaceholder.typicode.com/users",
  selectedDateRange,
}) {
  // ✅ get searchQuery from Redux (single source of truth)
  const searchQuery = useSelector((state) => state.searchQuery);

  // ----------------------------
  // Users state
  // ----------------------------
  const [usersList, setUsersList] = useState([]);
  const [isUsersLoading, setIsUsersLoading] = useState(true);
  const [usersLoadErrorMessage, setUsersLoadErrorMessage] = useState(null);

  // ----------------------------
  // Campaigns state (populated via window.AddCampaigns)
  // ----------------------------
  const [campaignList, setCampaignList] = useState([]);
  const setCampaignListRef = useRef(setCampaignList);

  useEffect(() => {
    setCampaignListRef.current = setCampaignList;
  }, [setCampaignList]);

  // ----------------------------
  // Fetch users (id + name)
  // ----------------------------
  useEffect(() => {
    let isCancelled = false;

    async function fetchUsersList() {
      setIsUsersLoading(true);
      setUsersLoadErrorMessage(null);

      try {
        const response = await fetch(usersUrl);
        if (!response.ok) {
          throw new Error(`Failed to fetch users: ${response.status}`);
        }

        const usersApiResponse = await response.json();

        if (!isCancelled) {
          const normalizedUsers = Array.isArray(usersApiResponse)
            ? usersApiResponse
                .filter((user) => user && user.id != null && user.name != null)
                .map((user) => ({ id: Number(user.id), name: String(user.name) }))
            : [];

          setUsersList(normalizedUsers);
        }
      } catch (error) {
        if (!isCancelled) {
          setUsersLoadErrorMessage(error?.message || "Unknown error");
        }
      } finally {
        if (!isCancelled) setIsUsersLoading(false);
      }
    }

    fetchUsersList();

    return () => {
      isCancelled = true;
    };
  }, [usersUrl]);

  // Build userId -> userName map for quick lookup
  const userIdToNameMap = useMemo(() => {
    const map = new Map();
    usersList.forEach((user) => map.set(user.id, user.name));
    return map;
  }, [usersList]);

  // ----------------------------
  // Helpers
  // ----------------------------
  const extractBudgetAmount = (campaignObject) => {
    if (!campaignObject || typeof campaignObject !== "object") return null;
    if (campaignObject.Budget != null) return campaignObject.Budget;
    if (campaignObject.budget != null) return campaignObject.budget;

    const budgetKey = Object.keys(campaignObject).find((key) => {
      const normalizedKey = key?.toLowerCase().replace(/\s+/g, "");
      return normalizedKey === "budget";
    });

    return budgetKey ? campaignObject[budgetKey] : null;
  };

  const parseCampaignDateString = (dateValue) => {
    if (!dateValue) return null;
    const parsed = moment(String(dateValue).trim(), ["M/D/YYYY", "D/M/YYYY"], true);
    return parsed.isValid() ? parsed : null;
  };

  const normalizeCampaignRecord = (rawCampaign) => {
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

  const formatDateForDisplay = (momentDate) =>
    momentDate ? momentDate.format("DD/MM/YYYY") : "—";

  const formatBudgetShort = (budgetNumber) => {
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

  // ✅ Active campaign logic
  const isCampaignActiveToday = (campaignStartDate, campaignEndDate) => {
    if (!campaignStartDate || !campaignEndDate) return false;
    const today = moment();
    return (
      today.isSameOrAfter(campaignStartDate, "day") &&
      today.isSameOrBefore(campaignEndDate, "day")
    );
  };

  // ----------------------------
  // Expose global AddCampaigns (append)
  // ----------------------------
  useEffect(() => {
    window.AddCampaigns = function AddCampaigns(campaignArray) {
      if (!Array.isArray(campaignArray)) {
        console.error("AddCampaigns expects an array of campaigns.");
        return { ok: false, appended: 0, error: "Input is not an array" };
      }

      const normalizedCampaigns = campaignArray.map(normalizeCampaignRecord);
      setCampaignListRef.current((previousCampaigns) => [
        ...previousCampaigns,
        ...normalizedCampaigns,
      ]);

      return { ok: true, appended: normalizedCampaigns.length };
    };

    return () => {
      try {
        delete window.AddCampaigns;
      } catch {
        window.AddCampaigns = undefined;
      }
    };
  }, []);

  // ----------------------------
  // Filtering (Search + DateRange + invalid campaign date)
  // ----------------------------
  const visibleCampaigns = useMemo(() => {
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

    return campaignList.filter((campaign) => {
      // Rule: hide invalid campaigns where endDate < startDate
      const hasInvalidCampaignDates =
        campaign.startDate &&
        campaign.endDate &&
        campaign.endDate.isBefore(campaign.startDate, "day");

      if (hasInvalidCampaignDates) return false;

      // Search: campaign name includes query
      if (
        isSearchEnabled &&
        !String(campaign.name || "").toLowerCase().includes(normalizedSearchQuery)
      ) {
        return false;
      }

      // Date range: show if start OR end is inside range
      if (isDateRangeEnabled) {
        const shouldShowBecauseDateMatches =
          isWithinSelectedRangeInclusive(campaign.startDate) ||
          isWithinSelectedRangeInclusive(campaign.endDate);

        if (!shouldShowBecauseDateMatches) return false;
      }

      return true;
    });
  }, [campaignList, searchQuery, selectedDateRange]);

  // ----------------------------
  // Render
  // ----------------------------
  return (
    <div>
      <div className="meta">
        {isUsersLoading && <span>Loading users…</span>}
        {!isUsersLoading && usersLoadErrorMessage && (
          <span className="error">Users error: {usersLoadErrorMessage}</span>
        )}
      </div>

      <div className="tableWrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>User Name</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Budget</th>
            </tr>
          </thead>

          <tbody>
            {visibleCampaigns.length === 0 ? (
              <tr>
                <td className="empty" colSpan={6}>
                  No campaigns to display. Use{" "}
                  <code>window.AddCampaigns([...])</code> in the console.
                </td>
              </tr>
            ) : (
              visibleCampaigns.map((campaign, index) => {
                const userName =
                  campaign.userId != null && userIdToNameMap.has(campaign.userId)
                    ? userIdToNameMap.get(campaign.userId)
                    : "Unknown User";

                const isActive = isCampaignActiveToday(
                  campaign.startDate,
                  campaign.endDate
                );

                return (
                  <tr key={`${campaign.id ?? "no-id"}-${index}`}>
                    <td>{campaign.name || "Unnamed Campaign"}</td>
                    <td>{userName}</td>
                    <td>{formatDateForDisplay(campaign.startDate)}</td>
                    <td>{formatDateForDisplay(campaign.endDate)}</td>
                    <td>
                      <span className={`dot ${isActive ? "green" : "red"}`} />
                      <span className="statusText">
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>{formatBudgetShort(campaign.budget)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

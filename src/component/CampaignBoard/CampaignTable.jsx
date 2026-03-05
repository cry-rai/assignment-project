import { formatDateForDisplay, formatBudgetShort, isCampaignActiveToday } from "./utils";

export default function CampaignTable({ visibleCampaigns, userIdToNameMap }) {
  return (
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
              No campaigns to display. Use <code>window.AddCampaigns([...])</code> in the console.
            </td>
          </tr>
        ) : (
          visibleCampaigns.map((campaign, index) => {
            const userName =
              campaign.userId != null && userIdToNameMap.has(campaign.userId)
                ? userIdToNameMap.get(campaign.userId)
                : "Unknown User";

            const isActive = isCampaignActiveToday(campaign.startDate, campaign.endDate);

            return (
              <tr key={`${campaign.id ?? "no-id"}-${index}`}>
                <td>{campaign.name || "Unnamed Campaign"}</td>
                <td>{userName}</td>
                <td>{formatDateForDisplay(campaign.startDate)}</td>
                <td>{formatDateForDisplay(campaign.endDate)}</td>
                <td>
                  <span className={`dot ${isActive ? "green" : "red"}`} />
                  <span className="statusText">{isActive ? "Active" : "Inactive"}</span>
                </td>
                <td>{formatBudgetShort(campaign.budget)}</td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}

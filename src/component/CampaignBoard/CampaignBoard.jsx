import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import CampaignTable from "./CampaignTable";
import { normalizeCampaignRecord, computeVisibleCampaigns } from "./utils";

export default function CampaignBoard({
  usersUrl = "https://jsonplaceholder.typicode.com/users",
  selectedDateRange,
}) {
  // ✅ get searchQuery from Redux (single source of truth)
  const searchQuery = useSelector((state) => state.searchQuery);

  // ----------------------------
  // Users state (use React Query)
  // ----------------------------
  const {
    data: usersApiResponse,
    isLoading: isUsersLoading,
    error: usersError,
  } = useQuery({
    queryKey: ["users", usersUrl],
    queryFn: async () => {
      const res = await fetch(usersUrl);
      if (!res.ok) throw new Error(`Failed to fetch users: ${res.status}`);
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const usersLoadErrorMessage = usersError?.message ?? null;

  const [usersList, setUsersList] = useState([]);

  // ----------------------------
  // Campaigns state (populated via window.AddCampaigns)
  // ----------------------------
  const [campaignList, setCampaignList] = useState([]);
  const setCampaignListRef = useRef(setCampaignList);

  useEffect(() => {
    setCampaignListRef.current = setCampaignList;
  }, [setCampaignList]);

  // Normalize API response into `usersList` used by the component
  useEffect(() => {
    const normalizedUsers = Array.isArray(usersApiResponse)
      ? usersApiResponse
          .filter((user) => user && user.id != null && user.name != null)
          .map((user) => ({ id: Number(user.id), name: String(user.name) }))
      : [];

    setUsersList(normalizedUsers);
  }, [usersApiResponse]);

  // Build userId -> userName map for quick lookup
  const userIdToNameMap = useMemo(() => {
    const map = new Map();
    usersList.forEach((user) => map.set(user.id, user.name));
    return map;
  }, [usersList]);

  

  // ----------------------------
  // Expose global AddCampaigns (append) and update React Query cache
  // ----------------------------
  const queryClient = useQueryClient();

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

      // also update query cache under 'campaigns' key so other consumers can read it
      try {
        queryClient.setQueryData(["campaigns"], (old = []) => [
          ...old,
          ...normalizedCampaigns,
        ]);
      } catch (e) {
        // non-fatal
      }

      return { ok: true, appended: normalizedCampaigns.length };
    };

    return () => {
      try {
        delete window.AddCampaigns;
      } catch {
        window.AddCampaigns = undefined;
      }
    };
  }, [queryClient]);

  
  const visibleCampaigns = useMemo(
    () => computeVisibleCampaigns(campaignList, searchQuery, selectedDateRange),
    [campaignList, searchQuery, selectedDateRange]
  );

  return (
    <div>
      <div className="meta">
        {isUsersLoading && <span>Loading users…</span>}
        {!isUsersLoading && usersLoadErrorMessage && (
          <span className="error">Users error: {usersLoadErrorMessage}</span>
        )}
      </div>

      <div className="tableWrap">
        <CampaignTable
          visibleCampaigns={visibleCampaigns}
          userIdToNameMap={userIdToNameMap}
        />
      </div>
    </div>
  );
}

import axios from "axios";
import { getApiBaseUrl } from "@/lib/api-base";

const API = getApiBaseUrl();

export async function getCompanyAnalytics(
  companyId: number
) {
  const token = localStorage.getItem("token");

  const response = await axios.get(
    `${API}/analytics/company/${companyId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

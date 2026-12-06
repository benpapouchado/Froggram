const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function fetchFollowConnections(
    userId: string
) {
    const response = await fetch(`${API_URL}/follow/connections/${userId}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
    })
    const data = await response.json();
    return data;
}

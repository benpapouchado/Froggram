const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function fetchUserFeed(userId: string) {
    
    const response = await fetch(`${API_URL}/photo/feed/${userId}`, {
        method: "GET",
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "fetch failed");
    }

    return data;
}
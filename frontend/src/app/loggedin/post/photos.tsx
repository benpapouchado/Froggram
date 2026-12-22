const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function fetchUserPosts(userId: string) {
    const response = await fetch(`${API_URL}/photo/fetch-user-posts/${userId}`, {
        method: "GET",
    });

    const data = await response.json();

    if (!response.ok) {
        // throw new Error(data.message || "fetch failed");
        const error = await data.text();
        console.error("S3 RESPONSE ERROR:", error);

        throw new Error(`S3 upload failed: ${data.status}`);
    }

    return data;
}
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function generatePreSignedUrlToRetrievePhoto(
    username: string,
    userId: string
) {
    const response = await fetch(`${API_URL}/photo/generate-pre-signed-url-to-retrieve-photo`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            username: username,
            userId: userId
        }),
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
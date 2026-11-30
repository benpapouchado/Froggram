const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function fetchPreSignedUrl(username: string) {

    const response = await fetch(`${API_URL}/photo/generate-pre-signed-url`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            username: username
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "fetch failed");
    }

    return data;
}

export async function postPhotoToS3(
    image: string,
    s3Url: string,
    mimeType: string
) {

    const response = await fetch(image);

    if (!response.ok) {
        throw new Error("Could not read local image");
    }

    const blob = await response.blob();

    const s3Response = await fetch(s3Url, {
        method: "PUT",
        headers: {
            "Content-Type": mimeType,
        },
        body: blob,
    });

    if (!s3Response.ok) {
        const error = await s3Response.text();
        console.error("S3 RESPONSE ERROR:", error);

        throw new Error(`S3 upload failed: ${s3Response.status}`);
    }

}
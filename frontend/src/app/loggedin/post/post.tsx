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

export async function postPhotoToS3(image: string, s3Url: string, mimeType: string) {
    const response = await fetch(image);
    const blob = response.blob();

    const s3Response = await fetch(s3Url, {
        method: "PUT",
        headers: {
            "Content-Type": "image/jpeg",
        },
        body: JSON.stringify({
            blob: blob
        }),
    });

    if (!s3Response.ok) {
        throw new Error("S3 upload failed");
    }

}
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function fetchPreSignedUrl(imageUrl: string) {

    const response = await fetch(`${API_URL}/photo/generate-pre-signed-url`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            imageUrl: imageUrl
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "fetch failed");
    }

    return data;
}

// export async function postPhotoToS3(url: string){

// }
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function sendLike(userId: string, photoId: string) {

    const response = await fetch(`${API_URL}/post-likes/send-like`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            likedBy: userId,
            postId: photoId
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "fetch failed");
    }

    return data;
}

export async function removeLike(likeId: string) {

    const response = await fetch(`${API_URL}/post-likes/remove-like/${likeId}`, {
        method: "DELETE",
    });

    if (!response.ok) {
        throw new Error("remove like failed");
    }

    return true;
    
}
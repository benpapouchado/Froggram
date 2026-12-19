const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function postComment(userId: string, photoId: string, content: string) {

    const response = await fetch(`${API_URL}/post-comments/send-comment`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            commentedBy: userId,
            postId: photoId,
            content: content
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
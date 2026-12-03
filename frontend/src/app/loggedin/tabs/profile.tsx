
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, Button, StyleSheet, Image } from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import { generatePreSignedUrlToRetrievePhoto } from "../post/photos";

type PhotoResponse = {
    photoId: string;
    originalUrl: string;
    thumbnailUrl: string;
    caption: string;
    likeCount: number;
    postedBy: string;
    postedAt: string;
};

export default function Profile() {
    const { user } = useAuth();
    const [posts, setPosts] = useState<PhotoResponse[]>([]);

    useEffect(() => {
        if (user) {
            generatePreSignedUrlToRetrievePhoto(user?.username, user?.userId).then(setPosts).catch((error) => {
                console.error("Error fetching pre-signed URL:", error);
            });
        }
    }, [user]);

    return (
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            {posts.map((post) => (
                <Image
                    key={post.photoId}
                    source={{
                        uri: post.originalUrl,
                    }}
                    style={{
                        width: 400,
                        height: 400,
                    }}
                    resizeMode="cover"
                />
            ))}
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    tinyLogo: {
        width: 50,
        height: 50,
    },
    logo: {
        width: 66,
        height: 58,
    },
});
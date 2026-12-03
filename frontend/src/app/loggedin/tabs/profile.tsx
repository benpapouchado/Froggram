
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, StyleSheet, Image, ScrollView } from "react-native";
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
            generatePreSignedUrlToRetrievePhoto(
                user.username,
                user.userId
            )
                .then(setPosts)
                .catch((error) => {
                    console.error("Error fetching photos:", error);
                });
        }
    }, [user]);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}
            >
                {posts.map((post) => (
                    <View key={post.photoId}>
                        <Image
                            source={{ uri: post.originalUrl }}
                            style={styles.image}
                            resizeMode="cover"
                        />
                        <Text>{post.caption}</Text>
                    </View>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
        width: "100%",
    },
    scrollContent: {
        alignItems: "center",
        paddingBottom: 30,
    },
    image: {
        width: "100%",
        aspectRatio: 1,
        marginBottom: 10,
    },
});

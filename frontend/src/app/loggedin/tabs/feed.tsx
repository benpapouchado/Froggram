import { SafeAreaView } from "react-native-safe-area-context";
import {
    View, Text, StyleSheet, Image, ScrollView, FlatList,
    Dimensions, Pressable, TextInput, KeyboardAvoidingView
} from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import { fetchUserFeed } from "../user_feed/user_feed";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { fetchFollowConnections } from "../follow_connections/follow";
import { sendLike, removeLike } from '../interactions/send-like';
import { postComment } from '../interactions/post-comment';

type User = {
    userId: string;
    username: string;
    profilePicUrl: string;
}

type Likes = {
    postId: any;
    likedBy: any;
    likedAt: Date;
    likeId: string | undefined;
}

type Comments = {
    postId: any;
    commentedBy: any;
    commentedAt: Date;
    content: string | undefined;
    commentId: string | undefined;
}

type PhotoResponse = {
    photoId: string;
    originalUrl: string;
    thumbnailUrl: string;
    caption: string;
    likes: Likes[];
    comments: Comments[];
    postedBy: User;
    postedAt: string;
    isProfilePicture: boolean;
};

export default function Feed() {

    const { user } = useAuth();

    const [posts, setPosts] = useState<PhotoResponse[]>([]);

    const [error, setError] = useState("");

    const [comment, setComment] = useState("");
    const profilePicThumbnailSize = 40;

    useEffect(() => {
        if (user) {
            fetchUserFeed(
                user.userId
            )
                .then(setPosts)
                .catch((error) => {
                    console.error("Error fetching feed:", error);
                });
        }
    }, [user]);

    console.log(posts.find(p => p.postedBy.profilePicUrl))

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}>
                <View>
                    <Text>
                        Top of the page
                    </Text>
                </View>

                {posts.map(post => (
                    <View key={post.photoId}>

                        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 15 }}>
                            {post.postedBy.profilePicUrl ?
                                <Image
                                    source={{ uri: post.postedBy.profilePicUrl }}
                                    style={{ width: profilePicThumbnailSize, height: profilePicThumbnailSize, borderRadius: profilePicThumbnailSize / 2, }}
                                    resizeMode="cover"

                                /> :
                                <Image source={require('../../../../assets/images/profile-pic/profile_pic.png')}
                                    style={{ width: profilePicThumbnailSize, height: profilePicThumbnailSize }} />}
                            <Text style={styles.username}>{post.postedBy.username}</Text>
                        </View>


                        <Image
                            source={{ uri: post.originalUrl }}
                            style={styles.image}
                            resizeMode="cover"
                        />
                    </View>
                ))}
            </ScrollView>
        </SafeAreaView>
    )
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
    above: {
        flexDirection: 'row',
        alignItems: 'center', 
        marginLeft: 15 
    },
    username: {
        marginLeft: 15,
        fontWeight: 'bold',
        fontSize: 17,
        marginVertical: 10,
    },
    image: {
        width: "100%",
        aspectRatio: 1,
        marginVertical: 20,
    },
});
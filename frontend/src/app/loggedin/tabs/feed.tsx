import { SafeAreaView } from "react-native-safe-area-context";
import {
    View, Text, StyleSheet, Image, ScrollView, FlatList,
    Dimensions, Pressable, TextInput, KeyboardAvoidingView
} from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import { fetchUserFeed } from "../user_feed/user_feed";
import FontAwesome from '@expo/vector-icons/FontAwesome';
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

    const [commentView, setCommentView] = useState();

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

    const handleSendLike = async (userId: string, postId: string) => {
        try {
            return await sendLike(userId, postId);
        } catch (err: any) {
            setError(err.message || "Like failed");
        }
    };

    const handleRemoveLike = async (userId: string, postId: string) => {
        const post = posts.find(p => p.photoId === postId);
        const like = post?.likes?.find(l => l.likedBy.userId === userId);

        if (!like?.likeId) {
            setError("Like not found");
            return;
        }

        try {
            await removeLike(like.likeId);
        } catch (err: any) {
            setError(err.message || "Like failed");
        }
    };

    const handleSendComment = async (userId: string, postId: string, content: string) => {
        try {
            return await postComment(userId, postId, content);
        } catch (err: any) {
            setError(err.message || "Comment failed");
        }
    };

    const post = (photoId: string) => {
        return posts.filter(post => post.photoId === photoId);
    }

    const photoLiked = (photoId: string, userId: string | undefined) => {
        return userId !== undefined && post(photoId).some(l => l.likes.some(
            like => like.likedBy?.userId === userId || like.likedBy === userId
        ));
    }

    const hitLikeButton = async (photoId: string, userId: string) => {
        const alreadyLiked = photoLiked(photoId, userId);

        if (alreadyLiked) {
            await handleRemoveLike(userId, photoId);
            setPosts((currentPosts) => currentPosts.map((item) =>
                item.photoId === photoId
                    ? { ...item, likes: item.likes.filter((like) => like.likedBy?.userId !== userId) }
                    : item
            ));
            return;
        }

        const newLike: Likes | undefined = await handleSendLike(userId, photoId);
        if (!newLike) return;

        setPosts((currentPosts) => currentPosts.map((item) =>
            item.photoId === photoId
                ? { ...item, likes: [...item.likes, newLike] }
                : item
        ));
    };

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

                        <View style={{ flexDirection: 'row', marginLeft: 20 }}>

                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Pressable onPress={() => {
                                    if (!user) return;
                                    hitLikeButton(post.photoId, user.userId);
                                }} >

                                    {photoLiked(post.photoId, user?.userId) ?
                                        <FontAwesome style={{ flex: 1 }} size={28} name="heart" color={'red'} /> :
                                        <FontAwesome style={{ flex: 1 }} size={28} name="heart-o" color={'black'} />
                                    }

                                </Pressable>
                                <Text style={image_styles.interaction_count}>{post.likes.length}</Text>
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Pressable >
                                    <FontAwesome size={28} name="comment-o" color={'black'} />
                                </Pressable>
                                <Text style={image_styles.interaction_count}>{post.comments.length}</Text>
                            </View>
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                            <Text style={image_styles.username}>{post.postedBy.username}</Text>
                            <Text style={image_styles.caption}>{post.caption}</Text>
                        </View>

                        {post.comments.length > 1 ?
                            <View>
                                <View key={post.comments[0].commentId}
                                    style={image_styles.comment_container}>
                                    <Text style={image_styles.comment_username}>{post.comments[0].commentedBy.username}</Text>
                                    <Text style={image_styles.comment}>{post.comments[0].content}</Text>
                                </View>
                                <Text style={image_styles.view_comments}>View all Comments</Text>
                            </View> :
                            post.comments.map((comment) =>
                                <View key={comment.commentId}
                                    style={image_styles.comment_container}>
                                    <Text style={image_styles.comment_username}>{comment.commentedBy.username}</Text>
                                    <Text style={image_styles.comment}>{comment.content}</Text>
                                </View>)}

                        <View style={{ marginLeft: 15, marginBottom: 20 }}>
                            <Text>{new Date(post.postedAt).toLocaleString("en-GB", {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                            }).replace(",", "")}</Text>
                        </View>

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

const image_styles = StyleSheet.create({
    username: {
        marginLeft: 15,
        fontWeight: 'bold',
        fontSize: 17,
        marginVertical: 10,
    },
    caption: {
        marginLeft: 5,
        textAlign: 'left',
        marginVertical: 10,
        fontSize: 16,
    },
    interaction_count: {
        flex: 5,
        paddingLeft: 1,
        paddingRight: 20,
        fontWeight: 'bold',
        fontSize: 16,
        marginRight: 5,
        marginLeft: 5,
    },
    comment_container: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center'
    },
    comment_button: {
        alignContent: 'center',
        justifyContent: 'center',
        flex: 1,
        borderRadius: 10,
        backgroundColor: "#c6310f",
        overflow: "hidden",
        borderWidth: 1,
        padding: 15,
        alignItems: "center",
        marginRight: 18,
        marginVertical: 20,
    },
    comment: {
        color: 'black',
        marginHorizontal: 5,
        alignContent: 'flex-start',
        justifyContent: 'flex-start',
        fontSize: 16,
    },
    comment_username: {
        color: 'black',
        marginLeft: 15,
        alignContent: 'flex-start',
        justifyContent: 'flex-start',
        fontWeight: 'bold',
        fontSize: 16,
    },
    view_comments: {
        marginLeft: 15,
        fontSize: 16,
        fontWeight: 'bold',
        color: 'navy',
        marginTop: 5,
        marginBottom: 5
    }
});
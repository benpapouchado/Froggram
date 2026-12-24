
import { SafeAreaView } from "react-native-safe-area-context";
import {
    View,
    Text,
    StyleSheet,
    Image,
    ScrollView,
    FlatList,
    Modal,
    Pressable,
    TextInput,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import { fetchUserFeed } from "../user_feed/user_feed";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { sendLike, removeLike } from "../interactions/send-like";
import { postComment } from "../interactions/post-comment";

type User = {
    userId: string;
    username: string;
    profilePicUrl: string;
};

type Likes = {
    postId: any;
    likedBy: any;
    likedAt: Date;
    likeId: string | undefined;
};

type Comments = {
    postId: any;
    commentedBy: User;
    commentedAt: Date;
    content: string | undefined;
    commentId: string | undefined;
    profilePicUrl: string | undefined;
};

type PhotoResponse = {
    photoId: string;
    originalUrl: string;
    thumbnailUrl: string;
    caption: string;
    likes: Likes[];
    comments: Comments[];
    postedBy: User;
    postedAt: Date;
    isProfilePicture: boolean;
};

export default function Feed() {
    const { user } = useAuth();

    const [posts, setPosts] = useState<PhotoResponse[]>([]);
    const [comment, setComment] = useState("");
    const [commentView, setCommentView] = useState<PhotoResponse | undefined>(
        undefined
    );
    const [commentsVisible, setCommentsVisible] = useState(false);
    const [error, setError] = useState("");

    const profilePicThumbnailSize = 40;

    const loadFeed = async () => {
        if (!user) return;

        try {
            const feed = await fetchUserFeed(user.userId);
            setPosts(feed);

            setCommentView((current) => {
                if (!current) return undefined;

                return feed.find(
                    (post: PhotoResponse) => post.photoId === current.photoId
                );
            });
        } catch (err: any) {
            console.error("Error fetching feed:", err);
            setError(err.message || "Could not load feed");
        }
    };

    useEffect(() => {
        loadFeed();
    }, [user]);

    const handleSendLike = async (userId: string, postId: string) => {
        try {
            return await sendLike(userId, postId);
        } catch (err: any) {
            setError(err.message || "Like failed");
            return undefined;
        }
    };

    const handleRemoveLike = async (userId: string, postId: string) => {
        const currentPost = posts.find(
            (post) => post.photoId === postId
        );

        const like = currentPost?.likes?.find(
            (item) =>
                item.likedBy?.userId === userId ||
                item.likedBy === userId
        );

        if (!like?.likeId) {
            setError("Like not found");
            return;
        }

        try {
            await removeLike(like.likeId);
        } catch (err: any) {
            setError(err.message || "Like failed");
            throw err;
        }
    };

    const photoLiked = (
        photoId: string,
        userId: string | undefined
    ) => {
        if (!userId) return false;

        const currentPost = posts.find(
            (post) => post.photoId === photoId
        );

        return currentPost?.likes?.some(
            (like) =>
                like.likedBy?.userId === userId ||
                like.likedBy === userId
        ) ?? false;
    };

    const hitLikeButton = async (
        photoId: string,
        userId: string
    ) => {
        const alreadyLiked = photoLiked(photoId, userId);

        if (alreadyLiked) {
            try {
                await handleRemoveLike(userId, photoId);

                setPosts((currentPosts) =>
                    currentPosts.map((item) =>
                        item.photoId === photoId
                            ? {
                                ...item,
                                likes: item.likes.filter(
                                    (like) =>
                                        like.likedBy?.userId !== userId &&
                                        like.likedBy !== userId
                                ),
                            } : item
                    )
                );
            } catch {

            }

            return;
        }

        const newLike: Likes | undefined =
            await handleSendLike(userId, photoId);

        if (!newLike) return;

        setPosts((currentPosts) =>
            currentPosts.map((item) =>
                item.photoId === photoId
                    ? {
                        ...item,
                        likes: [...item.likes, newLike],
                    }
                    : item
            )
        );
    };

    const openComments = (selectedPost: PhotoResponse) => {
        setCommentView(selectedPost);
        setComment("");
        setCommentsVisible(true);
    };

    const closeComments = () => {
        setCommentsVisible(false);
        setComment("");
    };

    const handleSendComment = async (
        userId: string,
        postId: string,
        content: string
    ) => {
        try {
            await postComment(userId, postId, content);

            await loadFeed();

            setComment("");
        } catch (err: any) {
            setError(err.message || "Comment failed");
        }
    };

    const submitComment = async () => {
        if (!user || !comment.trim() || !commentView) return;

        await handleSendComment(
            user.userId,
            commentView.photoId,
            comment.trim()
        );
    };

    const formatTimeAgo = (createdAt: Date | undefined): string => {
        if (!createdAt) return "Just now";

        const createdAtTime = new Date(createdAt).getTime();
        if (Number.isNaN(createdAtTime)) return "Just now";

        const now = Date.now();
        const msDifference = now - createdAtTime;

        const seconds = Math.floor(msDifference / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        const months = Math.floor(days / 30.4375);
        const years = Math.floor(days / 365.25);

        if (years > 0) return `${years}y`;
        if (months > 0) return `${months}m`;
        if (days > 0) return `${days}d`;
        if (hours > 0) return `${hours}h`;
        if (minutes > 0) return `${minutes}mins`;

        return seconds > 10 ? `${seconds} s` : 'Just now';
    };

    const formatTimeAgoCaption = (createdAt: Date | undefined): string => {
        if (!createdAt) return "Just now";

        const createdAtTime = new Date(createdAt).getTime();
        if (Number.isNaN(createdAtTime)) return "Just now";

        const now = Date.now();
        const msDifference = now - createdAtTime;

        const seconds = Math.floor(msDifference / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        const months = Math.floor(days / 30.4375);

        if (months > 0) return new Date(
            createdAt
        ).toLocaleString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        }).replace(",", "");
        if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
        if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;

        return seconds > 10 ? `${seconds} seconds ago` : 'Just now';
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}
            >
                <View>
                    <Text>Top of the page</Text>
                </View>

                {error ? (<Text style={styles.error}>{error}</Text>) : null}

                {posts.map((post) => (
                    <View key={post.photoId} style={styles.post}>
                        <View style={styles.postHeader}>
                            {post.postedBy.profilePicUrl ? (
                                <Image
                                    source={{
                                        uri: post.postedBy.profilePicUrl,
                                    }}
                                    style={{
                                        width: profilePicThumbnailSize,
                                        height: profilePicThumbnailSize,
                                        borderRadius:
                                            profilePicThumbnailSize / 2,
                                    }}
                                    resizeMode="cover"
                                />
                            ) : (
                                <Image
                                    source={require("../../../../assets/images/profile-pic/profile_pic.png")}
                                    style={{ width: profilePicThumbnailSize, height: profilePicThumbnailSize }}
                                />
                            )}

                            <Text style={styles.username}>
                                {post.postedBy.username}
                            </Text>
                        </View>

                        <Image
                            source={{ uri: post.originalUrl }}
                            style={styles.image}
                            resizeMode="cover"
                        />

                        <View style={styles.interactions}>
                            <View style={styles.interactionItem}>
                                <Pressable
                                    onPress={() => {
                                        if (!user) return;

                                        hitLikeButton(
                                            post.photoId,
                                            user.userId
                                        );
                                    }}
                                >
                                    {photoLiked(post.photoId, user?.userId) ?
                                        (<FontAwesome
                                            size={28}
                                            name="heart"
                                            color="red"
                                        />) :
                                        (<FontAwesome
                                            size={28}
                                            name="heart-o"
                                            color="black"
                                        />
                                        )}
                                </Pressable>

                                <Text style={styles.interactionCount}>
                                    {post.likes.length}
                                </Text>
                            </View>

                            <View style={styles.interactionItem}>
                                <Pressable
                                    onPress={() => openComments(post)}
                                >
                                    <FontAwesome
                                        size={28}
                                        name="comment-o"
                                        color="black"
                                    />
                                </Pressable>

                                <Text style={styles.interactionCount}>
                                    {post.comments.length}
                                </Text>
                            </View>
                        </View>

                        <Pressable
                            onPress={() => openComments(post)}
                        >
                            <View style={styles.captionRow}>
                                <Text style={styles.username}>
                                    {post.postedBy.username}
                                </Text>

                                <Text style={styles.caption}>
                                    {post.caption}
                                </Text>
                            </View>

                            {post.comments.length > 1 ? (
                                <View>
                                    <View style={styles.commentContainer}>
                                        <Text style={styles.commentUsername}>
                                            {post.comments[0].commentedBy.username}
                                        </Text>

                                        <Text style={styles.comment}>
                                            {post.comments[0].content}
                                        </Text>
                                    </View>

                                    <Text style={styles.viewComments}>
                                        View all Comments
                                    </Text>
                                </View>
                            ) : (
                                post.comments.map((item) => (
                                    <View
                                        key={
                                            item.commentId ??
                                            `${post.photoId}-${item.commentedAt}`
                                        }
                                        style={styles.commentContainer}
                                    >
                                        <Text style={styles.commentUsername}>
                                            {item.commentedBy.username}
                                        </Text>

                                        <Text style={styles.comment}>
                                            {item.content}
                                        </Text>
                                    </View>
                                ))
                            )}

                            <View style={styles.postDate}>
                                <Text>
                                    {formatTimeAgoCaption(new Date(post.postedAt))}
                                </Text>
                            </View>
                        </Pressable>
                    </View>
                ))}
            </ScrollView>

            <Modal
                visible={commentsVisible}
                transparent
                animationType="slide"
                onRequestClose={closeComments}
                statusBarTranslucent
            >
                <View style={styles.modalOverlay}>
                    <Pressable
                        style={styles.backdrop}
                        onPress={closeComments}
                    />

                    <KeyboardAvoidingView
                        behavior={
                            Platform.OS === "ios" ? "padding" : "height"
                        }
                        keyboardVerticalOffset={0}
                        style={styles.bottomSheet}
                    >

                        <View style={styles.modalHeader}>
                            <View style={styles.modalHandle} />

                            <Text style={styles.modalTitle}>
                                Comments
                            </Text>
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>

                            <View style={{ marginLeft: 15, marginVertical: 15 }}>
                                {posts.find(post => post.postedBy.userId === commentView?.postedBy.userId)?.postedBy.profilePicUrl
                                    ? (
                                        <Image
                                            source={{
                                                uri: posts.find(post => post.postedBy.userId === commentView?.postedBy.userId)
                                                    ?.postedBy.profilePicUrl
                                            }}
                                            style={{
                                                width: profilePicThumbnailSize,
                                                height: profilePicThumbnailSize,
                                                borderRadius:
                                                    profilePicThumbnailSize / 2,
                                            }}
                                            resizeMode="cover"
                                        />
                                    ) : (
                                        <Image
                                            source={require("../../../../assets/images/profile-pic/profile_pic.png")}
                                            style={{
                                                width: profilePicThumbnailSize, height: profilePicThumbnailSize,
                                            }}
                                        />
                                    )}
                            </View>

                            <View style={styles.commentModalContainer}>
                                <Text style={styles.commentUsername}>
                                    {commentView?.postedBy.username}
                                </Text>
                                <Text style={styles.modalComment}>
                                    {commentView?.caption}
                                </Text>
                            </View>
                            
                        </View>
                        <Text style={{ color: '#3e3e3e', marginLeft: 20 }}>
                            {formatTimeAgoCaption(commentView?.postedAt)}
                        </Text>
                        <FlatList
                            data={commentView?.comments ?? []}
                            keyExtractor={(item, index) =>
                                item.commentId ?? String(index)
                            }
                            renderItem={({ item }) => (

                                <View style={{ marginBottom: 15 }}>

                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        {item.profilePicUrl ? (
                                            <Image
                                                source={{
                                                    uri: item.profilePicUrl,
                                                }}
                                                style={{
                                                    width: profilePicThumbnailSize,
                                                    height: profilePicThumbnailSize,
                                                    borderRadius:
                                                        profilePicThumbnailSize / 2,
                                                }}
                                                resizeMode="cover"
                                            />
                                        ) : (
                                            <Image
                                                source={require("../../../../assets/images/profile-pic/profile_pic.png")}
                                                style={{ width: profilePicThumbnailSize, height: profilePicThumbnailSize }}
                                            />
                                        )}
                                        <View style={styles.commentModalContainer}>
                                            <View style={{ flexDirection: 'row' }}>
                                                <Text style={styles.commentUsername}>
                                                    {item.commentedBy.username}
                                                </Text>
                                                <Text style={{ color: '#3e3e3e', marginLeft: 5 }}>{formatTimeAgo(item.commentedAt)}</Text>

                                            </View>

                                            <Text style={styles.modalComment}>
                                                {item.content}
                                            </Text>

                                        </View>
                                    </View>

                                </View>
                            )}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={
                                styles.commentsListContent
                            }
                            ListEmptyComponent={
                                <Text style={styles.emptyComments}>
                                    No comments yet. Be the first to comment!
                                </Text>
                            }
                        />

                        <View style={styles.commentInputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="Add a comment..."
                                value={comment}
                                onChangeText={setComment}
                                multiline
                            />

                            <Pressable
                                onPress={submitComment}
                                disabled={!comment.trim()}
                                style={[
                                    styles.addButton,
                                    !comment.trim() &&
                                    styles.addButtonDisabled,
                                ]}
                            >
                                <Text style={styles.addButtonText}>
                                    Add
                                </Text>
                            </Pressable>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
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
    post: {
        width: "100%",
    },
    postHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginLeft: 15,
    },
    username: {
        marginLeft: 15,
        fontWeight: "bold",
        fontSize: 17,
        alignItems: 'center'
    },
    image: {
        width: "100%",
        aspectRatio: 1,
        marginTop: 10,
        marginBottom: 15
    },
    interactions: {
        flexDirection: "row",
        marginLeft: 20,
    },
    interactionItem: {
        flexDirection: "row",
        alignItems: "center",
    },
    interactionCount: {
        paddingLeft: 5,
        paddingRight: 10,
        fontWeight: "bold",
        fontSize: 16,
        marginHorizontal: 1,
    },
    captionRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        marginTop: 10,
        marginBottom: 5
    },
    caption: {
        marginLeft: 5,
        textAlign: "left",
        fontSize: 16,
    },
    commentContainer: {
        flexDirection: 'row',
        justifyContent: "flex-start",
        alignItems: "flex-start",
        paddingVertical: 3,
    },
    commentModalContainer: {
        justifyContent: "flex-start",
        alignItems: "flex-start",
        paddingVertical: 3,
        flexDirection: 'column'
    },
    commentUsername: {
        color: "black",
        marginLeft: 15,
        fontWeight: "bold",
        fontSize: 16,
    },
    comment: {
        color: "black",
        fontSize: 16,
        flexShrink: 1,
        marginLeft: 5
    },
    modalComment: {
        color: "black",
        fontSize: 16,
        flexShrink: 1,
        marginLeft: 15
    },
    viewComments: {
        marginLeft: 15,
        fontSize: 16,
        fontWeight: "bold",
        color: "navy",
        marginTop: 5,
        marginBottom: 5,
    },
    postDate: {
        marginLeft: 15,
        marginBottom: 25,
        marginTop: 5
    },
    error: {
        color: "red",
        margin: 10,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(0,0,0,0.5)",
    },
    backdrop: {
        flex: 1,
    },
    bottomSheet: {
        height: "70%",
        backgroundColor: "white",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        overflow: "hidden",
    },
    modalHeader: {
        alignItems: "center",
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
    modalHandle: {
        width: 40,
        height: 5,
        borderRadius: 5,
        backgroundColor: "#ccc",
        marginBottom: 12,
    },
    modalTitle: {
        fontWeight: "bold",
        fontSize: 18,
    },
    commentsListContent: {
        padding: 15,
        flexGrow: 1,
    },
    emptyComments: {
        textAlign: "center",
        color: "#888",
        marginTop: 20,
    },
    commentInputContainer: {
        flexDirection: "row",
        alignItems: "center",
        padding: 10,
        borderTopWidth: 1,
        borderTopColor: "#eee",
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 12,
        margin: 5,
        fontSize: 16,
        color: "#000",
        maxHeight: 100,
    },
    addButton: {
        borderRadius: 10,
        backgroundColor: "#c6310f",
        paddingVertical: 14,
        paddingHorizontal: 16,
        margin: 5,
    },
    addButtonDisabled: {
        opacity: 0.5,
    },
    addButtonText: {
        color: "white",
        fontWeight: "bold",
    },
});

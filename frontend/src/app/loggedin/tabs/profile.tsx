import { SafeAreaView } from "react-native-safe-area-context";
import {
    View, Text, StyleSheet, Image, ScrollView, FlatList,
    Dimensions, Pressable, TextInput, KeyboardAvoidingView
} from "react-native";
import { User } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import { generatePreSignedUrlToRetrievePhoto } from "../post/photos";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { fetchFollowConnections } from "../follow_connections/follow";
import { sendLike, removeLike } from '../interactions/send-like';
import { postComment } from '../interactions/post-comment';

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
    postedBy: string;
    postedAt: string;
    isProfilePicture: boolean;
};

type FollowConnections = {
    following: string[];
    followers: string[];
};

const windowWidth = Dimensions.get('window').width;

export default function Profile(user: User) {

    const [posts, setPosts] = useState<PhotoResponse[]>([]);
    const [followConnections, setFollowConnections] = useState<FollowConnections>({
        following: [],
        followers: []
    });
    const [thumbnailView, setThumbnailView] = useState<boolean>(true);
    const [error, setError] = useState("");

    const [comment, setComment] = useState("");

    useEffect(() => {
        if (user) {
            fetchFollowConnections(user.userId)
                .then(setFollowConnections)
                .catch((error) => {
                    console.error("Error fetching follow connections:", error);
                });
            generatePreSignedUrlToRetrievePhoto(
                user.userId,
                true
            )
                .then(setPosts)
                .catch((error) => {
                    console.error("Error fetching photos:", error);
                });
        }
    }, [user]);

    const profile_pic = posts.filter((post) => (post.isProfilePicture === true));
    const photos = posts.filter((post) => (post.isProfilePicture === false));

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

    const thumbnailSize = 40;

    return (
        <SafeAreaView style={styles.container}>

            {!thumbnailView && (
                <Pressable onPress={() => setThumbnailView(!thumbnailView)} style={styles.backButton}>
                    <FontAwesome size={28} name="arrow-left" color={'black'} />
                </Pressable>
            )}

            {thumbnailView ? (
                <>
                    <View style={styles.bar}>

                        <View >
                            {profile_pic.length > 0 ?
                                <Image
                                    source={{ uri: profile_pic[0].originalUrl }}
                                    style={{ width: 150, height: 150, borderRadius: 150 / 2, }}
                                    resizeMode="cover"

                                /> :
                                <Image source={require('../../../../assets/images/profile-pic/profile_pic.png')}
                                    style={{ width: 150, height: 150 }} />}

                        </View>

                        <View>
                            <Text style={styles.username}>{user?.username}</Text>

                            <View style={{ flexDirection: 'row' }}>
                                <View style={{ padding: 10 }}>
                                    <Text>{photos.length}</Text>
                                    <Text>Posts</Text>
                                </View>

                                <View style={{ padding: 10 }}>
                                    <Text>{followConnections?.following.length}</Text>
                                    <Text>Following</Text>
                                </View>

                                <View style={{ padding: 10 }}>
                                    <Text>{followConnections?.followers.length}</Text>
                                    <Text>Followers</Text>
                                </View>
                            </View>
                        </View>
                    </View>


                    <View style={{ flex: 1, backgroundColor: '#f1e7f5f4', }}>
                        <Text style={styles.bio}>{user?.bio}</Text>
                    </View>

                    <Pressable onPress={() => setThumbnailView(!thumbnailView)}>
                        <FlatList
                            data={photos.map((post) => ({ uri: post.thumbnailUrl }))}
                            numColumns={3}
                            columnWrapperStyle={grid_styles.row}
                            renderItem={({ item }) =>
                                <Image source={item} style={grid_styles.image} />}
                        />
                    </Pressable>
                </>
            ) : (
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={true}
                >
                    {photos.map((post) => (
                        <View key={post.photoId}>
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center'
                            }}>

                                <View style={{marginLeft: 15}}>
                                    {profile_pic[0]?.thumbnailUrl ?
                                        <Image
                                            source={{ uri: profile_pic[0]?.thumbnailUrl }}
                                            style={{ width: thumbnailSize, height: thumbnailSize, borderRadius: thumbnailSize / 2, }}
                                            resizeMode="cover"

                                        /> :
                                        <Image source={require('../../../../assets/images/profile-pic/profile_pic.png')}
                                            style={{ width: thumbnailSize, height: thumbnailSize }} />}

                                </View>



                                <Text style={image_styles.username}>{user?.username}</Text>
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
                                    <Pressable onPress={() => setThumbnailView(!thumbnailView)}>
                                        <FontAwesome size={28} name="comment-o" color={'black'} />
                                    </Pressable>
                                    <Text style={image_styles.interaction_count}>{post.comments.length}</Text>
                                </View>

                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                                <Text style={image_styles.username}>{user?.username}</Text>
                                <Text style={image_styles.caption}>{post.caption}</Text>
                            </View>

                            {post.comments.map((comment) =>
                                <View key={comment.commentId} style={{
                                    flexDirection: 'row',
                                    marginTop: 5,
                                    justifyContent: 'flex-start',
                                    alignItems: 'center'
                                }}>
                                    <Text style={image_styles.comment_username}>{comment.commentedBy.username}</Text>
                                    <Text style={image_styles.comment}>{comment.content}</Text>
                                </View>)}

                            <View style={{ marginLeft: 15, marginTop: 20 }}>
                                <Text>{new Date(post.postedAt).toLocaleString("en-GB", {
                                    day: "2-digit",
                                    month: "long",
                                    year: "numeric",
                                }).replace(",", "")}</Text>
                            </View>

                            <View style={{ flexDirection: 'row' }}>

                                <KeyboardAvoidingView behavior="padding" style={{ flex: 10 }} keyboardVerticalOffset={90} >
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Add Comment"
                                        placeholderTextColor="#A0A0A0"
                                        value={comment}
                                        onChangeText={setComment}
                                        autoCapitalize="none"
                                        autoCorrect={false} />
                                </KeyboardAvoidingView>



                                <View >
                                    <Pressable onPress={() => {
                                        if (!user) return;
                                        handleSendComment(user.userId, post.photoId, comment);
                                        setComment("");
                                    }}>
                                        <Text style={image_styles.comment_button}>Add</Text>
                                    </Pressable>
                                </View>

                            </View>

                        </View>
                    ))}
                </ScrollView>
            )}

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
    bar: {
        flexDirection: 'row',
        gap: 10,
        backgroundColor: '#f1e7f5f4',
        padding: 10,
        alignItems: 'center',
        justifyContent: 'space-evenly'
    },
    image: {
        width: "100%",
        aspectRatio: 1,
        marginVertical: 20,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 20,
        marginBottom: 20
    },
    backButtonText: {
        textAlign: 'left',
        marginVertical: 10,
        fontSize: 16,
        fontWeight: 'bold',
    },
    username: {
        textAlign: 'left',
        marginVertical: 10,
        marginLeft: 10,
        fontSize: 20,
        fontWeight: 'bold',
    },
    bio: {
        textAlign: 'left',
        marginTop: 10,
        marginLeft: 20,
        fontSize: 17,
    },
    caption: {
        textAlign: 'left',
        marginVertical: 5,
        marginLeft: 10,
        fontSize: 16,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 15,
        margin: 18,
        fontSize: 16,
        color: "#000000",
    },
});

const grid_styles = StyleSheet.create({
    row: {
        marginBottom: 20,
        alignContent: 'flex-start',
        justifyContent: 'flex-start',
    },
    image: {
        width: windowWidth / 3 - 2,
        height: windowWidth / 3 - 2,
        marginBottom: 5,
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
        marginLeft: 10,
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
        fontSize: 15,
    },
    comment_username: {
        color: 'black',
        marginLeft: 15,
        alignContent: 'flex-start',
        justifyContent: 'flex-start',
        fontWeight: 'bold',
        fontSize: 15,
    }
});

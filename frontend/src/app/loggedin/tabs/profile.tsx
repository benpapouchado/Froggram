
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, StyleSheet, Image, ScrollView, FlatList, Dimensions, Pressable } from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import { generatePreSignedUrlToRetrievePhoto } from "../post/photos";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { fetchFollowConnections } from "../follow_connections/follow";
import { sendLike } from '../interactions/send-like';

type PhotoResponse = {
    photoId: string;
    originalUrl: string;
    thumbnailUrl: string;
    caption: string;
    likeCount: number;
    postedBy: string;
    postedAt: string;
    isProfilePicture: boolean;
};

type FollowConnections = {
    following: string[];
    followers: string[];
};

type LikeRequest = {
    photoId: string;
    likedBy: string;
}

const windowWidth = Dimensions.get('window').width;

export default function Profile() {
    const { user } = useAuth();
    // const user = {
    //     username: "penicillin",
    //     userId: "0207df2c-4ec3-4fb8-bc9f-c39fd8ca527a"
    // }
    const [posts, setPosts] = useState<PhotoResponse[]>([]);
    const [followConnections, setFollowConnections] = useState<FollowConnections>({
        following: [],
        followers: []
    });
    const [thumbnailView, setThumbnailView] = useState<boolean>(true);
    const [likePhoto, setLikePhoto] = useState<LikeRequest[]>([]);
    const [error, setError] = useState("");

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

    const size = 150;

    const profile_pic = posts.filter((post) => (post.isProfilePicture === true));
    const photos = posts.filter((post) => (post.isProfilePicture === false));

    const handleSendLike = async (userId: string, postId: string) => {
        try {
            await sendLike(userId, postId);
        } catch (err: any) {
            setError(err.message || "Like failed");
        }
    };

    const photoLiked = (photoId: string, userId: string | undefined) => {
        return userId !== undefined && likePhoto.some(
            like => like.photoId === photoId && like.likedBy === userId
        );
    }

    const hitLikeButton = (photoId: string, userId: string) => {
        setLikePhoto((liked) => {
            const alreadyLiked = liked.some(
                (like) => like.photoId === photoId && like.likedBy === userId
            );

            if (alreadyLiked) {
                return liked.filter(
                    (like) => !(like.photoId === photoId && like.likedBy === userId)
                );
            }

            return [...liked, { photoId, likedBy: userId }];
        });
    };

    return (
        <SafeAreaView style={styles.container}>

            {!thumbnailView && (
                <Pressable onPress={() => setThumbnailView(!thumbnailView)} style={styles.backButton}>
                    <FontAwesome size={28} name="arrow-left" color={'black'} />
                </Pressable>
            )}

            {thumbnailView ? (
                <>
                    <Text style={styles.username}>{user?.username}</Text>
                    <View style={styles.bar}>

                        <View style={{ flex: 1 }}>
                            {profile_pic.length > 0 ?
                                <Image
                                    source={{ uri: profile_pic[0].originalUrl }}
                                    style={{ width: size, height: size, borderRadius: size / 2, }}
                                    resizeMode="cover"

                                /> :
                                <Image source={require('../../../../assets/images/profile-pic/profile_pic.png')}
                                    style={{ width: size, height: size }} />}

                        </View>

                        <View style={{ flex: 1 }}>
                            <Text>{photos.length}</Text>
                            <Text>Posts</Text>
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text>{followConnections?.following.length}</Text>
                            <Text>Following</Text>
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text>{followConnections?.followers.length}</Text>
                            <Text>Followers</Text>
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
                            <Image
                                source={{ uri: post.originalUrl }}
                                style={styles.image}
                                resizeMode="cover"
                            />
                            <View style={{ flexDirection: 'row', marginLeft: 20 }}>

                                <View style={{ marginRight: 20 }}>
                                    <Pressable onPress={() => {
                                        if (!user) return;
                                        hitLikeButton(post.photoId, user.userId);
                                        handleSendLike(user?.userId, post.photoId);
                                    }} >

                                        {photoLiked(post.photoId, user?.userId) ?
                                            <FontAwesome size={28} name="heart" color={'red'} /> :
                                            <FontAwesome size={28} name="heart-o" color={'black'} />
                                        }

                                    </Pressable>
                                </View>

                                <View >
                                    <Pressable onPress={() => setThumbnailView(!thumbnailView)}>
                                        <FontAwesome size={28} name="comment-o" color={'black'} />
                                    </Pressable>
                                </View>

                            </View>

                            <Text style={image_styles.username}>{user?.username}</Text>
                            <Text style={image_styles.caption}>{post.caption}</Text>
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
        alignItems: 'center'
    },
    image: {
        width: "100%",
        aspectRatio: 1,
        marginVertical: 20,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 20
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
        alignContent: 'flex-start',
        justifyContent: 'flex-start',
        fontWeight: 'bold',
        fontSize: 20,
        marginVertical: 5,
    },
    caption: {
        marginLeft: 15,
        textAlign: 'left',
        marginVertical: 10,
        fontSize: 16,
    },
    like_button: {

    }
});
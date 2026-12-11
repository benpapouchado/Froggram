
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, StyleSheet, Image, ScrollView, FlatList, Dimensions, Pressable } from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import { generatePreSignedUrlToRetrievePhoto } from "../post/photos";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { fetchFollowConnections } from "../follow_connections/follow";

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

const windowWidth = Dimensions.get('window').width;

export default function Profile() {
    const { user } = useAuth();
    const [posts, setPosts] = useState<PhotoResponse[]>([]);
    const [followConnections, setFollowConnections] = useState<FollowConnections>({
        following: [],
        followers: []
    });
    const [thumbnailView, setThumbnailView] = useState<boolean>(true);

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
                                    source={{ uri: profile_pic[0].thumbnailUrl }}
                                    style={{ width: size, height: size, borderRadius: size / 2 }} 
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

                    <View style={{ flex: 1 }}>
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

                            <Text style={styles.caption}>{post.caption}</Text>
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
        marginBottom: 10,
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
        marginVertical: 10,
        marginLeft: 10,
        fontSize: 16,
    },
    caption: {
        textAlign: 'left',
        marginVertical: 10,
        marginLeft: 10,
        fontSize: 16,
    },
});

const grid_styles = StyleSheet.create({
    row: {
        justifyContent: 'space-around',
        marginBottom: 20,
    },
    image: {
        width: windowWidth / 3 - 2,
        height: windowWidth / 3 - 2,
        marginBottom: 10,
    },
});
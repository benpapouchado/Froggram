
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, StyleSheet, Image, ScrollView, FlatList, Dimensions, Pressable } from "react-native";
import { useAuth } from "../../../context/AuthContext";
import { useEffect, useState } from "react";
import { generatePreSignedUrlToRetrievePhoto } from "../post/photos";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Host, Column } from '@expo/ui';

type PhotoResponse = {
    photoId: string;
    originalUrl: string;
    thumbnailUrl: string;
    caption: string;
    likeCount: number;
    postedBy: string;
    postedAt: string;
};

const windowWidth = Dimensions.get('window').width;

export default function Profile() {
    const { user } = useAuth();
    const [posts, setPosts] = useState<PhotoResponse[]>([]);
    const [thumbnailView, setThumbnailView] = useState<boolean>(true);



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

            {!thumbnailView && (
                <Pressable onPress={() => setThumbnailView(!thumbnailView)} style={styles.backButton}>
                    <FontAwesome size={28} name="arrow-left" color={'black'} />
                    <Text style={styles.backButtonText}>Back</Text>
                </Pressable>
            )}

            {thumbnailView ? (
                <>
                    <View style={{ flexDirection: 'row', gap: 10 }}>

                        <View style={{ flex: 1}}>
                            <Text style={styles.username}>{user?.username}</Text>
                            <Text style={styles.bio}>{user?.bio}</Text>
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text>Following</Text>
                            <Text>{user?.following}</Text>
                        </View>

                        <View style={{ flex: 1}}>
                            <Text>Followers</Text>
                            <Text>{user?.followers}</Text>
                        </View>

                    </View>
                    <Pressable onPress={() => setThumbnailView(!thumbnailView)}>
                        <FlatList
                            data={posts.map((post) => ({ uri: post.thumbnailUrl }))}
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
                    {posts.map((post) => (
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
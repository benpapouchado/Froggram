import { CameraMode, CameraType, CameraView, useCameraPermissions, } from "expo-camera";
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from "react";
import { Button, Pressable, StyleSheet, TextInput, Text, View, Alert } from "react-native";
import { Image } from "expo-image";
import * as ImageManipulator from 'expo-image-manipulator';
import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { fetchPreSignedUrl, postPhotoToS3, savePostToDatabase } from '../post/post';
import { useAuth } from "../../../context/AuthContext";
import { createThumbnail } from "../post/thumbnail";

const API_URL = process.env.EXPO_PUBLIC_API_URL;


export default function ImageSelect() {
    const [image, setImage] = useState<string | null>(null);
    const [mimeType, setMimeType] = useState<string | null>();
    const { user } = useAuth();
    const [openList, setOpenList] = useState<boolean>(false);
    const [caption, setCaption] = useState<string | null>();

    const pickImage = async () => {

        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert('Permission required', 'Permission to access the media library is required.');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [16, 9],
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            setMimeType(result.assets[0].mimeType || "image/jpeg");
        }
    };

    const takePhoto = async () => {
        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert('Permission required', 'Permission to access the camera is required.');
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            setMimeType(result.assets[0].mimeType || "image/jpeg");
        }

    };

    const [error, setError] = useState("");

    const upload = async () => {

        try {
            setError("");

            if (!image) {
                throw new Error("No image selected");
            }

            const username = user?.username;

            if (!username) {
                throw new Error("Username unavailable");
            }

            const url = await fetchPreSignedUrl(username);

            if (!url?.originalUrl) {
                throw new Error("Backend did not return an S3 URL");
            }

            if (!url?.thumbnailUrl) {
                throw new Error("Backend did not return an S3 thumbnail URL");
            }

            const thumbnail = await createThumbnail(image);

            postPhotoToS3(
                image,
                url.originalUrl,
                mimeType || "image/jpeg"
            );

            await postPhotoToS3(
                thumbnail,
                url.thumbnailUrl,
                mimeType || "image/jpeg"
            );

            await savePostToDatabase(
                user?.userId,
                url?.id,
                url?.originalUrl,
                url?.thumbnailUrl,
                caption);


        } catch (err: any) {
            console.error("UPLOAD ERROR:", err);

            setError(err.message || "Upload failed");
        }
    };

    return (
        <View style={imageSelect.container}>
            <Button title="Photo Library" onPress={pickImage} />
            <Button title="Take a photo" onPress={takePhoto} />

            {image &&
                <View>
                    <TextInput
                        style={imageSelect.input}
                        placeholder="Caption"
                        value={caption || ""}
                        onChangeText={setCaption}
                    />
                    <Image source={{ uri: image }} style={imageSelect.image} />
                    <Pressable onPress={upload}
                        style={{
                            padding: 15,
                            backgroundColor: "#007AFF",
                            borderRadius: 10,
                            alignItems: "center",
                            margin: 20,
                        }}>
                        <Text>Upload</Text></Pressable>
                </View>}
        </View>
    );
}

const imageSelect = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width: 400,
        height: 400,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        margin: 5,
    },
});
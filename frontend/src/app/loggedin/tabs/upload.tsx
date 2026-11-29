import { CameraMode, CameraType, CameraView, useCameraPermissions, } from "expo-camera";
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from "react";
import { Button, Pressable, StyleSheet, Text, View, Alert } from "react-native";
import { Image } from "expo-image";
import * as ImageManipulator from 'expo-image-manipulator';
import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { fetchPreSignedUrl } from '../post/post';
import { useAuth } from "../../../context/AuthContext";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function ImageSelect() {
    const [image, setImage] = useState<string | null>(null);

    const[openList, setOpenList] = useState<boolean>(false);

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
        }
    };

        const [s3Url, setS3Url] = useState("");
        const [error, setError] = useState("");

        const fetchUrl = async () => {
            try {
                setError("");

                if (!image) {
                    throw new Error("image url is unavailable");
                }
                const url = await fetchPreSignedUrl(image);
                setS3Url(url.s3Url);
            } catch (err: any) {
                setError(err.message || "fetch url failed");
            } 
        };

        const upload = async () => {}

    return (
        <View style={imageSelect.container}>
            <Text>{s3Url}</Text>
            <Button title="Photo Library" onPress={pickImage} />
            <Button title="Take a photo" onPress={takePhoto} />
            <Button title="Upload" onPress={fetchUrl} />
            {image && <Image source={{ uri: image }} style={imageSelect.image} />}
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
});
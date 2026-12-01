import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export async function createThumbnail(imageUri: string) {
    // Optionally pass maxWidth/maxHeight to downsample large images during decoding
    const context = ImageManipulator.manipulate(imageUri, {
        maxWidth: 400,
        maxHeight: 400,
    });

    // Resize to thumbnail width while preserving aspect ratio
    context.resize({ width: 200, height: null });

    const renderedImage = await context.renderAsync();
    const result = await renderedImage.saveAsync({
        compress: 0.7,
        format: SaveFormat.JPEG,
    });

    return result.uri;
}
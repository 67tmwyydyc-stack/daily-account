import {
  isImageAttachment,
  isValidAttachmentSize,
} from "./config";

const MAX_IMAGE_DIMENSION = 2000;

const TARGET_IMAGE_SIZE = 500 * 1024;

const MAX_SOURCE_IMAGE_SIZE =
  25 * 1024 * 1024;

const MAX_IMAGE_PIXELS = 40000000;

const QUALITY_LEVELS = [
  0.85,
  0.75,
  0.65,
  0.55,
  0.45,
];

function canvasToBlob(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(
            new Error("IMAGE_COMPRESSION_FAILED")
          );
          return;
        }

        resolve(blob);
      },
      "image/jpeg",
      quality
    );
  });
}

export async function compressAttachment(
  file: File
): Promise<File> {
  if (!isImageAttachment(file.type)) {
    return file;
  }

  if (
    file.size <= 0 ||
    file.size > MAX_SOURCE_IMAGE_SIZE
  ) {
    throw new Error("INVALID_IMAGE_SIZE");
  }

  const image = await createImageBitmap(file);

  const canvas = document.createElement("canvas");

  try {
    if (
      image.width <= 0 ||
      image.height <= 0 ||
      image.width * image.height >
        MAX_IMAGE_PIXELS
    ) {
      throw new Error("INVALID_IMAGE_DIMENSIONS");
    }

    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION /
        Math.max(image.width, image.height)
    );

    canvas.width = Math.max(
      1,
      Math.round(image.width * scale)
    );

    canvas.height = Math.max(
      1,
      Math.round(image.height * scale)
    );

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error(
        "IMAGE_COMPRESSION_FAILED"
      );
    }

    context.fillStyle = "#FFFFFF";

    context.fillRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    context.imageSmoothingEnabled = true;

    context.imageSmoothingQuality = "high";

    context.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    let bestBlob: Blob | null = null;

    for (const quality of QUALITY_LEVELS) {
      const blob = await canvasToBlob(
        canvas,
        quality
      );

      if (
        !bestBlob ||
        blob.size < bestBlob.size
      ) {
        bestBlob = blob;
      }

      if (blob.size <= TARGET_IMAGE_SIZE) {
        break;
      }
    }

    if (
      !bestBlob ||
      bestBlob.type !== "image/jpeg" ||
      !isValidAttachmentSize(bestBlob.size)
    ) {
      throw new Error(
        "IMAGE_COMPRESSION_FAILED"
      );
    }

    const baseName =
      file.name
        .replace(/\.[^.]+$/, "")
        .replace(
          /[\u0000-\u001F\u007F/\\]/g,
          "_"
        )
        .trim() || "receipt";

    const safeName = Array.from(baseName)
      .slice(0, 240)
      .join("");

    return new File(
      [bestBlob],
      `${safeName}.jpg`,
      {
        type: "image/jpeg",
        lastModified: file.lastModified,
      }
    );
  } finally {
    image.close();

    canvas.width = 0;
    canvas.height = 0;
  }
}
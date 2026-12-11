import { ApiError } from "../shared/errors";
import { companyProfilePhotoMaxBytes } from "./company-profile-photo-contracts";

const png = [137, 80, 78, 71, 13, 10, 26, 10];
const jpeg = [255, 216, 255];
const invalidImage = () => new ApiError(415, "COMPANY_PROFILE_PHOTO_TYPE_NOT_ALLOWED", "올바른 JPG 또는 PNG 사진을 선택해 주세요.");

export async function validateCompanyProfilePhoto(file: Blob) {
  if (file.size === 0) throw new ApiError(422, "COMPANY_PHOTO_EMPTY_FILE", "빈 파일은 올릴 수 없어요. 다른 사진을 선택해 주세요.");
  if (file.size > companyProfilePhotoMaxBytes) throw new ApiError(413, "COMPANY_PROFILE_PHOTO_TOO_LARGE", "5MB 이하의 사진을 선택해 주세요.");
  const type = file.type;
  const signature = type === "image/png" ? png : type === "image/jpeg" ? jpeg : null;
  if (signature) {
    const bytes = new Uint8Array(await file.slice(0, signature.length).arrayBuffer());
    if (signature.every((byte, index) => bytes[index] === byte)) return type;
  }
  throw invalidImage();
}

export async function validateCompanyProfilePhotoUpload(file: File) {
  const type = await validateCompanyProfilePhoto(file);
  try {
    if (typeof createImageBitmap === "function") {
      const image = await createImageBitmap(file);
      image.close();
    } else if (typeof Image !== "undefined") {
      const url = URL.createObjectURL(file);
      try {
        const preview = new Image();
        preview.src = url;
        await preview.decode();
      } finally { URL.revokeObjectURL(url); }
    }
  } catch {
    throw invalidImage();
  }
  return type;
}

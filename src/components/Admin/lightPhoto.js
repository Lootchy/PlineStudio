// Allège une photo avant son envoi : 1600 px de côté au plus, en JPEG.
// Une photo d'appareil (12 Mo, 7000 px) figeait l'accueil pendant qu'elle se chargeait.
const LONGEST_SIDE = 1600;
const ALREADY_LIGHT = 600 * 1024;

export default async function lightPhoto(file) {
  let photo;
  try {
    photo = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error("cette photo ne peut pas être lue par le navigateur. Enregistrez-la en JPG ou en PNG, puis réessayez.");
  }
  const { width, height } = photo;
  const ratio = Math.min(1, LONGEST_SIDE / Math.max(width, height));
  if (ratio === 1 && file.size <= ALREADY_LIGHT) {
    photo.close();
    return file;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; // le JPEG n'a pas de transparence
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
  if (!blob) throw new Error("la photo n'a pas pu être allégée. Réessayez avec une image plus petite.");
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
}

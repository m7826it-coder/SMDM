const PLACEHOLDER = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/+F9PQAI8wNPvd7POQAAAABJRU5ErkJggg==';

// 1. مسح المجلدات وتجهيز كل الملفات الموجودة فيها وقت البناء
const imageContext = require.context('../../assets/images', false, /\.(png|jpe?g|gif|webp)$/);
const musicContext = require.context('../../assets/music', false, /\.(mp3|wav|m4a)$/);

export function getImage(key: string) {
  try {
    // يجب إضافة ./ قبل اسم الملف لأن context يتعرف على المسارات بهذا الشكل
    return imageContext(`./${key}`);
  } catch {
    return { uri: PLACEHOLDER };
  }
}

export function getMusic(index: number) {
  try {
    return musicContext(`./track${index}.mp3`);
  } catch {
    return null;
  }
}